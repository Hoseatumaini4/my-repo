# Work environment

You are the new data hire at **Kijani Mart**, a made-up shop chain. This is practice on invented data.

## Start
1. Open the repository in GitHub Codespaces (branch `data-skills-lab`). The first setup takes several minutes.
2. When the terminal says `Ready`, you have Python, R, Spark, Docker, Git, a practice cloud and (on demand) Hadoop.

## Practise a concept
```
lab list spark
lab demo spark 4     # run the worked example
lab open spark 4     # read the task, get your own file
lab run spark 4      # run your file
```
Books: `sql python r spark hadoop cloud apps ml`. Run `hadoop-up` before Hadoop commands and `cloud-up` before `aws` commands.

Shell chapters run in a new throwaway folder (`/tmp/lab-scratch-*`), so they never touch this repository.

Not runnable here: Airflow, gcloud/az, BigQuery and Hive syntax, YARN. Those chapters are for reading.

## Do the job
Run commands from the repository root. Paths in tickets such as `job/data` sit inside `workspace/`.

Tickets are in `job/tickets/`, T01 to T08. Do them in order. Put scripts in `job/work/`, then ask for review:
```
python workspace/job/check.py T01
python workspace/job/check.py all
```

## Work like a team member
- One branch per ticket: `git switch -c t01-clean-orders`
- Commit with a clear message, push, and open a pull request.
- In the pull request, say what you found, what you decided and what you would check next.

## What to tell an employer
These are **practice projects on invented data**, not employment. Say exactly that, then show the pull requests and explain your decisions. That is real evidence of what you can do.

## Cost
Codespaces has a free monthly allowance on personal accounts. **Stop the codespace when you finish** (github.com/codespaces), and check your usage in GitHub billing settings.
