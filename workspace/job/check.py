"""Checks your ticket work, like a reviewer would. Usage: python workspace/job/check.py T01  (or: all)"""
import csv, importlib.util, io, os, sqlite3, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path

JOB = Path(__file__).resolve().parent
DATA, OUT, WORK = JOB / 'data', JOB / 'out', JOB / 'work'


def rows(path):
    need(path.exists(), f'I cannot find {path.relative_to(JOB.parent)}')
    with open(path, newline='') as f:
        return list(csv.DictReader(f))


def need(condition, message):
    if not condition:
        raise AssertionError(message)


def truth():
    """The correct cleaned orders, worked out from the raw data."""
    price = {p['product_id']: float(p['list_price']) for p in rows(DATA / 'products.csv')}
    good = {}
    for r in rows(DATA / 'orders.csv'):
        if int(r['qty']) >= 1:
            r['city'] = r['city'].strip().title()
            r['unit_price'] = float(r['unit_price'] or price[r['product_id']])
            good[r['order_id']] = r
    return good


def revenue_by_city():
    total = defaultdict(float)
    for r in truth().values():
        if r['status'] == 'completed':
            total[r['city']] += int(r['qty']) * r['unit_price']
    return total


def close(a, b):
    return abs(float(a) - b) < 0.02


def T01():
    got, want = rows(OUT / 'orders_clean.csv'), truth()
    need(len(got) == len(want), f'Expected {len(want)} rows, found {len(got)}. Check duplicates and bad quantities.')
    need({r['order_id'] for r in got} == set(want), 'Some order_id values are missing or repeated.')
    for r in got:
        w = want[r['order_id']]
        need(r['city'] == w['city'], f"Order {r['order_id']}: city is {r['city']!r}, expected {w['city']!r}.")
        need(r['unit_price'] and close(r['unit_price'], w['unit_price']), f"Order {r['order_id']}: wrong unit_price.")


def T02():
    path = WORK / 't02.sql'
    need(path.exists(), 'Write your query in job/work/t02.sql')
    con = sqlite3.connect(f'file:{DATA / "kijani.db"}?mode=ro', uri=True)
    cur = con.execute(path.read_text().strip().rstrip(';'))
    got = cur.fetchall()
    want = sorted(revenue_by_city().items(), key=lambda x: -x[1])
    need(len(got) == len(want), f'Expected {len(want)} rows (one per city), got {len(got)}. Are city names normalised?')
    for (city, value), (c, v) in zip(got, want):
        need(city == c, f'Order or city names are off: got {city!r} where {c!r} belongs.')
        need(close(value, v), f'{c}: revenue {value} is not right. Check duplicates, missing prices, bad qty, status.')


def T03():
    got = {r['city']: r for r in rows(OUT / 'branch_summary.csv')}
    count = Counter(r['city'] for r in truth().values() if r['status'] == 'completed')
    total = revenue_by_city()
    need(set(got) == set(count), f'Cities should be {sorted(count)}, got {sorted(got)}.')
    for c, r in got.items():
        need(int(r['orders']) == count[c], f'{c}: orders should count completed orders only.')
        need(close(r['revenue'], total[c]), f'{c}: revenue is off.')
        need(close(r['avg_order'], total[c] / count[c]), f'{c}: avg_order is off.')


def T04():
    folder = OUT / 'sales_parquet'
    need(folder.is_dir(), 'No Parquet folder at job/out/sales_parquet')
    need(list(folder.glob('month=2026-*')), 'The data is not partitioned by month (expected folders like month=2026-01).')
    from pyspark.sql import SparkSession
    spark = SparkSession.builder.master('local[2]').getOrCreate()
    df = spark.read.parquet(str(folder))
    missing = {'order_id', 'city', 'category', 'revenue', 'month'} - set(df.columns)
    need(not missing, f'Missing columns: {missing}')
    want = {k: r for k, r in truth().items() if r['status'] == 'completed'}
    got = df.select('order_id', 'revenue').collect()
    need(len(got) == len(want), f'Expected {len(want)} rows, found {len(got)}.')
    need(close(sum(r['revenue'] for r in got), sum(revenue_by_city().values())), 'Total revenue is off.')


def T05():
    path = OUT / 'city_counts.txt'
    need(path.exists(), 'No job/out/city_counts.txt')
    got = dict(line.split('\t') for line in path.read_text().split('\n') if line.strip())
    want = Counter(r['city'].strip().title() for r in rows(DATA / 'orders.csv'))
    need({k: int(v) for k, v in got.items()} == dict(want), 'Counts differ. Did you skip the header and normalise names?')


def T06():
    env = dict(os.environ, AWS_ACCESS_KEY_ID='practice', AWS_SECRET_ACCESS_KEY='practice', AWS_DEFAULT_REGION='us-east-1')
    done = subprocess.run(['aws', '--endpoint-url', 'http://localhost:5000', 's3', 'cp', 's3://kijani-lake/curated/orders/orders_clean.csv', '-'],
                          capture_output=True, text=True, env=env)
    need(done.returncode == 0, 'Could not read the object. Is cloud-up running and the key exactly right?')
    got = list(csv.DictReader(io.StringIO(done.stdout)))
    need(len(got) == len(truth()), 'The uploaded file does not have the cleaned row count.')


def T07():
    got = {r['delivery_id']: r['late'] for r in rows(OUT / 'predictions.csv')}
    want = {r['delivery_id']: r['late'] for r in rows(DATA / '.answers.csv')}
    need(set(got) == set(want), 'Predict every delivery_id in the test file, once.')
    score = sum(got[k].strip() in (v, v + '.0') for k, v in want.items()) / len(want)
    print(f'     accuracy on unseen deliveries: {score:.1%}')
    need(score >= 0.80, 'Below the 80% target.')


def T08():
    path = WORK / 'api.py'
    need(path.exists(), 'No job/work/api.py')
    from fastapi.testclient import TestClient
    spec = importlib.util.spec_from_file_location('api', path)
    module = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(WORK))
    spec.loader.exec_module(module)
    client = TestClient(module.app)
    for city, value in revenue_by_city().items():
        res = client.get(f'/revenue/{city.lower()}')
        need(res.status_code == 200, f'/revenue/{city.lower()} returned {res.status_code}')
        need(res.json().get('city') == city, f'"city" should be {city!r}.')
        need(close(res.json().get('revenue', -1), value), f'{city}: revenue is off.')
    need(client.get('/revenue/atlantis').status_code == 404, 'An unknown city should return 404.')


TICKETS = {f.__name__: f for f in (T01, T02, T03, T04, T05, T06, T07, T08)}

if __name__ == '__main__':
    wanted = [a.upper() for a in sys.argv[1:]]
    if wanted == ['ALL']:
        wanted = list(TICKETS)
    if not wanted or any(w not in TICKETS for w in wanted):
        sys.exit(__doc__)
    passed = 0
    for name in wanted:
        try:
            TICKETS[name]()
            print(f'PASS {name}')
            passed += 1
        except AssertionError as e:
            print(f'FIX  {name}: {e}')
        except Exception as e:
            print(f'FIX  {name}: your work raised {type(e).__name__}: {e}')
    print(f'{passed} of {len(wanted)} passed')
    sys.exit(passed != len(wanted))
