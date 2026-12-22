"""Creates the raw data for Kijani Mart, a made-up shop chain used for practice."""
import csv, random, sqlite3
from datetime import date, timedelta
from pathlib import Path

DATA = Path(__file__).parent / 'data'
CITIES = ['Nairobi', 'Arusha', 'Kampala', 'Mombasa']
PRODUCTS = [(1, 'Rice 5kg', 'Food', 8.5), (2, 'Cooking oil 2L', 'Food', 6.0), (3, 'Soap', 'Home', 1.2),
            (4, 'Charger', 'Electronics', 7.0), (5, 'Sugar 2kg', 'Food', 3.1), (6, 'Bucket', 'Home', 4.4)]


def write(name, header, rows):
    with open(DATA / name, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


def main():
    DATA.mkdir(exist_ok=True)
    r = random.Random(2026)
    orders = []
    for i in range(1, 1201):
        pid, _, _, price = r.choice(PRODUCTS)
        city = r.choice(CITIES)
        city = r.choice([city, city, city, city.upper(), city.lower(), f' {city} '])
        qty = r.choice([1, 1, 2, 2, 3, 4, 5]) if r.random() > 0.03 else r.choice([0, -1])
        day = date(2026, 1, 1) + timedelta(days=r.randrange(180))
        status = r.choice(['completed'] * 8 + ['cancelled', 'returned'])
        price_text = f'{price:.2f}' if r.random() > 0.02 else ''
        orders.append([1000 + i, day.isoformat(), city, pid, qty, price_text, status])
    orders += r.sample(orders, 40)          # the till system sometimes sends a row twice
    r.shuffle(orders)
    write('orders.csv', ['order_id', 'order_date', 'city', 'product_id', 'qty', 'unit_price', 'status'], orders)
    write('products.csv', ['product_id', 'name', 'category', 'list_price'], PRODUCTS)

    def delivery():
        km, items, rain = round(r.uniform(1, 30), 1), r.randint(1, 8), int(r.random() < 0.3)
        score = 0.16 * km + 0.2 * items + 1.8 * rain - 4 + r.gauss(0, 0.8)
        return [km, items, rain, int(score > 0)]

    cols = ['delivery_id', 'distance_km', 'items', 'raining', 'late']
    write('deliveries_train.csv', cols, [[i, *delivery()] for i in range(1, 801)])
    test = [[i, *delivery()] for i in range(801, 1001)]
    write('deliveries_test.csv', cols[:-1], [t[:-1] for t in test])
    write('.answers.csv', ['delivery_id', 'late'], [[t[0], t[-1]] for t in test])

    db = DATA / 'kijani.db'
    db.unlink(missing_ok=True)
    con = sqlite3.connect(db)
    for table, file in (('orders', 'orders.csv'), ('products', 'products.csv')):
        with open(DATA / file) as f:
            head, *rows = list(csv.reader(f))
        kinds = {'order_id': 'INT', 'product_id': 'INT', 'qty': 'INT', 'unit_price': 'REAL', 'list_price': 'REAL'}
        con.execute(f"CREATE TABLE {table} ({', '.join(f'{h} {kinds.get(h, chr(84) + 'EXT')}' for h in head)})")
        con.executemany(f"INSERT INTO {table} VALUES ({','.join('?' * len(head))})",
                        [[v if v != '' else None for v in row] for row in rows])
    con.commit()
    con.close()
    print('Kijani Mart data written to', DATA)


if __name__ == '__main__':
    main()
