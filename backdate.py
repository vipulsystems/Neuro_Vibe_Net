import os
import random
from datetime import datetime, timedelta

# --- SETTINGS ---
start_date = datetime(2023, 4, 28)
end_date = datetime(2023, 12, 31)
total_commits = 200
# ----------------

days_range = (end_date - start_date).days
file_name = "contribution_log.txt"

for i in range(total_commits):
    # Randomly pick a day within your range
    random_days = random.randint(0, days_range)
    commit_date = start_date + timedelta(days=random_days)
    
    # Format date for Git
    formatted_date = commit_date.strftime('%Y-%m-%dT12:00:00')
    
    # Make a small change to a file
    with open(file_name, "a") as f:
        f.write(f"Commit {i} on {formatted_date}\n")
    
    # Stage and Commit with backdate
    os.system(f"git add {file_name}")
    os.system(f'GIT_AUTHOR_DATE="{formatted_date}" GIT_COMMITTER_DATE="{formatted_date}" git commit -m "Retroactive contribution {i}"')

print(f"Done! Created {total_commits} backdated commits.")