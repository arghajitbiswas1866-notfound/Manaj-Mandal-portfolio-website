
from supabase_client import supabase

response = (
    supabase
    .table("news")
    .select("id")
    .limit(1)
    .execute()
)

print("Supabase connection successful!")
print("News table is accessible.")
print("Records found:", len(response.data))
