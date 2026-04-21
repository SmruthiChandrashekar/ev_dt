from db import get_recent_data

df = get_recent_data()
print(df.tail())