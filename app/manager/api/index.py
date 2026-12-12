"""Vercel 서버 함수. 컴퓨터에서 쓰는 server.py 를 그대로 쓰고, 직원 확인만 Supabase 로 한다."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import server  # noqa: E402


class handler(server.Handler):
    pass
