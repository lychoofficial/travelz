import os
import tempfile

# Must run before any `app` import so settings/database pick up the test DB.
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mktemp(suffix='.db')}"
os.environ["JWT_SECRET"] = "test-secret-not-for-production"
os.environ["ENV"] = "test"
