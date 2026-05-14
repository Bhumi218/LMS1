from datetime import date
from pathlib import Path
from threading import Lock
from typing import List, Optional
import hashlib
import json
from urllib.parse import quote

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr


DATA_DIR = Path(__file__).resolve().parent / "data"
DATA_FILE = DATA_DIR / "lms_database.json"
db_lock = Lock()

DEFAULT_DATA = {
    "users": [],
    "books": [
        {"id": 1, "title": "Design Patterns", "author": "Erich Gamma", "category": "Software", "status": "Available"},
        {"id": 2, "title": "Clean Code", "author": "Robert C. Martin", "category": "Development", "status": "Issued"},
        {"id": 3, "title": "The Pragmatic Programmer", "author": "Andrew Hunt", "category": "Software", "status": "Available"},
        {"id": 4, "title": "Digital Fortress", "author": "Dan Brown", "category": "Fiction", "status": "Returned"},
        {"id": 5, "title": "Atomic Habits", "author": "James Clear", "category": "Self Help", "status": "Available"},
    ],
    "members": [
        {"id": 1, "name": "Amelia Hayes", "email": "amelia@example.com", "membership": "Gold", "joined": "2024-01-18"},
        {"id": 2, "name": "Noah Patel", "email": "noah@example.com", "membership": "Silver", "joined": "2023-11-03"},
        {"id": 3, "name": "Luna Gomez", "email": "luna@example.com", "membership": "Bronze", "joined": "2024-02-09"},
    ],
    "issues": [
        {
            "id": 1,
            "member_id": 2,
            "book_id": 2,
            "issue_date": "2026-05-10",
            "due_date": "2026-05-20",
            "return_date": None,
            "returned": False,
        }
    ],
    "fines": [
        {
            "id": 1,
            "member_id": 2,
            "title": "Late Return",
            "amount": 12,
            "status": "Pending",
            "created_at": "2026-05-12",
            "payment_method": None,
            "paid_at": None,
        },
        {
            "id": 2,
            "member_id": 3,
            "title": "Book Damage",
            "amount": 35,
            "status": "Completed",
            "created_at": "2026-05-11",
            "payment_method": "Cash",
            "paid_at": "2026-05-11",
        },
    ],
    "attendance": [
        {"id": 1, "member_id": 1, "member_name": "Amelia Hayes", "course": "Software", "entry_time": "09:00", "exit_time": "13:00", "date": "2026-05-12", "status": "Present"},
        {"id": 2, "member_id": 2, "member_name": "Noah Patel", "course": "Development", "entry_time": "10:00", "exit_time": "14:00", "date": "2026-05-12", "status": "Present"},
        {"id": 3, "member_id": 3, "member_name": "Luna Gomez", "course": "Software", "entry_time": "", "exit_time": "", "date": "2026-05-12", "status": "Absent"},
    ],
    "reports": [],
}


def ensure_database():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        save_data(DEFAULT_DATA)
        return

    data = load_data()
    changed = False
    for key, value in DEFAULT_DATA.items():
        if key not in data:
            data[key] = value
            changed = True
    changed = normalize_database(data) or changed
    if changed:
        save_data(data)


def normalize_database(data):
    changed = False
    for member in data.get("members", []):
        if "phone" not in member:
            member["phone"] = ""
            changed = True

    normalized_attendance = []
    for record in data.get("attendance", []):
        if "member_name" in record and "date" in record:
            normalized_attendance.append(record)
            continue

        old_status = (record.get("status") or "").lower()
        normalized_attendance.append(
            {
                "id": record.get("id"),
                "member_id": record.get("member_id"),
                "member_name": record.get("name") or record.get("member_name") or "",
                "course": record.get("course") or "General",
                "entry_time": record.get("entry_time") or "",
                "exit_time": record.get("exit_time") or "",
                "date": record.get("date") or record.get("marked_at") or date.today().isoformat(),
                "status": "Absent" if old_status in {"pending", "inactive", "absent"} else "Present",
            }
        )
        changed = True
    if normalized_attendance != data.get("attendance", []):
        data["attendance"] = normalized_attendance
        changed = True

    data.setdefault("reports", [])
    return changed


def load_data():
    with db_lock:
        with DATA_FILE.open("r", encoding="utf-8") as file:
            return json.load(file)


def save_data(data):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with db_lock:
        with DATA_FILE.open("w", encoding="utf-8") as file:
            json.dump(data, file, indent=2)


def next_id(items):
    return max((item["id"] for item in items), default=0) + 1


def matches_query(item, query, fields):
    if not query:
        return True
    needle = query.strip().lower()
    return any(needle in str(item.get(field, "")).lower() for field in fields)


def require_text(value: str, field_name: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail=f"{field_name} is required")
    return cleaned


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def get_db():
    return load_data()


class UserAuth(BaseModel):
    name: Optional[str] = None
    email: EmailStr
    password: str


class BookCreate(BaseModel):
    title: str
    author: str
    category: str
    status: Optional[str] = "Available"


class MemberCreate(BaseModel):
    name: str
    email: EmailStr
    membership: Optional[str] = "Bronze"
    phone: Optional[str] = ""





class IssueCreate(BaseModel):
    member_id: int
    book_id: int
    due_date: date


class FineCreate(BaseModel):
    member_id: int
    title: str
    amount: float
    status: Optional[str] = "Pending"


class PaymentCreate(BaseModel):
    method: Optional[str] = "Cash"


class AttendanceCreate(BaseModel):
    member_id: Optional[int] = None
    member_name: Optional[str] = ""
    course: str
    entry_time: Optional[str] = ""
    exit_time: Optional[str] = ""
    attendance_date: date
    status: Optional[str] = "Present"


class ReportItem(BaseModel):
    label: str
    value: int


class ReportCreate(BaseModel):
    label: str
    value: int


class DashboardResponse(BaseModel):
    activeBooks: int
    members: int
    booksIssued: int
    pendingFines: str
    reports: List[ReportItem]


ensure_database()
app = FastAPI(title="LMS Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3001",
        "http://localhost:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.post("/auth/login")
def login(payload: UserAuth, db=Depends(get_db)):
    user = next((item for item in db["users"] if item["email"].lower() == payload.email.lower()), None)
    if user and user["password_hash"] == hash_password(payload.password):
        return {"name": user["name"], "email": user["email"], "token": "dummy-token", "id": user["id"]}
    raise HTTPException(status_code=401, detail="Invalid email or password")


@app.post("/auth/signup")
def signup(payload: UserAuth, db=Depends(get_db)):
    if any(item["email"].lower() == payload.email.lower() for item in db["users"]):
        raise HTTPException(status_code=400, detail="Email already exists")

    if not payload.name or not payload.name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    new_user = {
        "id": next_id(db["users"]),
        "name": payload.name.strip(),
        "email": payload.email.lower(),
        "password_hash": hash_password(payload.password),
        "created_at": date.today().isoformat(),
    }
    db["users"].append(new_user)
    save_data(db)
    return {"name": new_user["name"], "email": new_user["email"], "token": "dummy-token", "id": new_user["id"]}


@app.get("/books")
def get_books(q: Optional[str] = None, db=Depends(get_db)):
    return [item for item in db["books"] if matches_query(item, q, ["id", "title", "author", "category", "status"])]


@app.get("/books/{book_id}")
def get_book(book_id: int, db=Depends(get_db)):
    book = next((item for item in db["books"] if item["id"] == book_id), None)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@app.post("/books")
def add_book(book: BookCreate, db=Depends(get_db)):
    new_book = {
        "id": next_id(db["books"]),
        "title": require_text(book.title, "Book title"),
        "author": require_text(book.author, "Author"),
        "category": require_text(book.category, "Category"),
        "status": book.status or "Available",
    }
    db["books"].append(new_book)
    save_data(db)
    return new_book


@app.put("/books/{book_id}")
def update_book(book_id: int, book: BookCreate, db=Depends(get_db)):
    existing = next((item for item in db["books"] if item["id"] == book_id), None)
    if not existing:
        raise HTTPException(status_code=404, detail="Book not found")

    existing.update(
        {
            "title": require_text(book.title, "Book title"),
            "author": require_text(book.author, "Author"),
            "category": require_text(book.category, "Category"),
            "status": book.status or existing.get("status", "Available"),
        }
    )
    save_data(db)
    return existing


@app.delete("/books/{book_id}")
def delete_book(book_id: int, db=Depends(get_db)):
    book = next((item for item in db["books"] if item["id"] == book_id), None)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if any(item["book_id"] == book_id and not item.get("returned") for item in db["issues"]):
        raise HTTPException(status_code=400, detail="Cannot delete a book that is currently issued")
    db["books"] = [item for item in db["books"] if item["id"] != book_id]
    save_data(db)
    return {"deleted": True, "id": book_id}


@app.get("/members")
def get_members(q: Optional[str] = None, db=Depends(get_db)):
    return [item for item in db["members"] if matches_query(item, q, ["id", "name", "email", "membership", "phone", "joined"])]


@app.post("/members")
def add_member(member: MemberCreate, db=Depends(get_db)):
    if any(item["email"].lower() == member.email.lower() for item in db["members"]):
        raise HTTPException(status_code=400, detail="Member email already exists")

    new_member = {
        "id": next_id(db["members"]),
        "name": require_text(member.name, "Name"),
        "email": member.email.lower(),
        "membership": member.membership or "Bronze",
        "phone": member.phone or "",
        "joined": date.today().isoformat(),
    }
    db["members"].append(new_member)
    save_data(db)
    return new_member


@app.put("/members/{member_id}")
def update_member(member_id: int, member: MemberCreate, db=Depends(get_db)):
    existing = next((item for item in db["members"] if item["id"] == member_id), None)
    if not existing:
        raise HTTPException(status_code=404, detail="Member not found")
    if any(item["id"] != member_id and item["email"].lower() == member.email.lower() for item in db["members"]):
        raise HTTPException(status_code=400, detail="Member email already exists")
    existing.update({
        "name": require_text(member.name, "Name"),
        "email": member.email.lower(),
        "membership": member.membership or existing.get("membership", "Bronze"),
        "phone": member.phone or "",
    })
    save_data(db)
    return existing


@app.delete("/members/{member_id}")
def delete_member(member_id: int, db=Depends(get_db)):
    member = next((item for item in db["members"] if item["id"] == member_id), None)
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    if any(item["member_id"] == member_id and not item.get("returned") for item in db["issues"]):
        raise HTTPException(status_code=400, detail="Cannot delete a member with active issued books")
    db["members"] = [item for item in db["members"] if item["id"] != member_id]
    db["attendance"] = [item for item in db.get("attendance", []) if item.get("member_id") != member_id]
    save_data(db)
    return {"deleted": True, "id": member_id}


def member_name(db, member_id):
    member = next((item for item in db["members"] if item["id"] == member_id), None)
    return member["name"] if member else "Unknown"


def book_title(db, book_id):
    book = next((item for item in db["books"] if item["id"] == book_id), None)
    return book["title"] if book else "Unknown"


def build_issue_rows(db):
    rows = []
    today = date.today()
    for issue in db["issues"]:
        due_date = date.fromisoformat(issue["due_date"])
        if issue.get("returned"):
            status = "Returned"
        elif due_date < today:
            status = "Overdue"
        elif due_date == today:
            status = "Due Today"
        else:
            status = "Issued"
        rows.append(
            {
                "id": issue["id"],
                "title": book_title(db, issue["book_id"]),
                "member": member_name(db, issue["member_id"]),
                "issue_date": issue["issue_date"],
                "due_date": issue["due_date"],
                "return_date": issue.get("return_date") or "-",
                "status": status,
            }
        )
    return rows


@app.get("/issues")
def get_issues(q: Optional[str] = None, db=Depends(get_db)):
    rows = build_issue_rows(db)
    rows = [item for item in rows if matches_query(item, q, ["id", "title", "member", "issue_date", "due_date", "return_date", "status"])]
    return sorted(rows, key=lambda item: item["id"], reverse=True)


@app.post("/issues")
def issue_book(payload: IssueCreate, db=Depends(get_db)):
    member = next((item for item in db["members"] if item["id"] == payload.member_id), None)
    book = next((item for item in db["books"] if item["id"] == payload.book_id), None)

    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.get("status") == "Issued":
        raise HTTPException(status_code=400, detail="Book is already issued")

    issue = {
        "id": next_id(db["issues"]),
        "member_id": payload.member_id,
        "book_id": payload.book_id,
        "issue_date": date.today().isoformat(),
        "due_date": payload.due_date.isoformat(),
        "return_date": None,
        "returned": False,
    }
    db["issues"].append(issue)
    book["status"] = "Issued"
    save_data(db)
    return issue


@app.put("/issues/{issue_id}")
def update_issue(issue_id: int, payload: IssueCreate, db=Depends(get_db)):
    issue = next((item for item in db["issues"] if item["id"] == issue_id), None)
    member = next((item for item in db["members"] if item["id"] == payload.member_id), None)
    book = next((item for item in db["books"] if item["id"] == payload.book_id), None)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue record not found")
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if payload.book_id != issue["book_id"] and book.get("status") == "Issued":
        raise HTTPException(status_code=400, detail="Book is already issued")

    old_book = next((item for item in db["books"] if item["id"] == issue["book_id"]), None)
    if old_book and old_book["id"] != payload.book_id and not issue.get("returned"):
        old_book["status"] = "Available"
    issue.update({
        "member_id": payload.member_id,
        "book_id": payload.book_id,
        "due_date": payload.due_date.isoformat(),
    })
    if not issue.get("returned"):
        book["status"] = "Issued"
    save_data(db)
    return issue


@app.delete("/issues/{issue_id}")
def delete_issue(issue_id: int, db=Depends(get_db)):
    issue = next((item for item in db["issues"] if item["id"] == issue_id), None)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue record not found")
    if not issue.get("returned"):
        book = next((item for item in db["books"] if item["id"] == issue["book_id"]), None)
        if book:
            book["status"] = "Available"
    db["issues"] = [item for item in db["issues"] if item["id"] != issue_id]
    save_data(db)
    return {"deleted": True, "id": issue_id}


@app.post("/issues/{issue_id}/return")
def return_book(issue_id: int, db=Depends(get_db)):
    issue = next((item for item in db["issues"] if item["id"] == issue_id), None)
    if not issue:
        raise HTTPException(status_code=404, detail="Issue record not found")
    if issue.get("returned"):
        return issue

    issue["returned"] = True
    issue["return_date"] = date.today().isoformat()
    book = next((item for item in db["books"] if item["id"] == issue["book_id"]), None)
    if book:
        book["status"] = "Available"

    today = date.today()
    due_date = date.fromisoformat(issue["due_date"])
    if today > due_date:
        days_late = (today - due_date).days
        db["fines"].append(
            {
                "id": next_id(db["fines"]),
                "member_id": issue["member_id"],
                "title": f"Late Return ({days_late} days)",
                "amount": days_late * 5,
                "status": "Pending",
                "created_at": today.isoformat(),
                "payment_method": None,
                "paid_at": None,
            }
        )

    save_data(db)
    return issue


def build_fine_rows(db):
    return [
        {
            "id": fine["id"],
            "member_id": fine["member_id"],
            "member": member_name(db, fine["member_id"]),
            "title": fine["title"],
            "amount": f"${fine['amount']}",
            "status": fine["status"],
            "created_at": fine["created_at"],
            "payment_method": fine.get("payment_method") or "-",
            "paid_at": fine.get("paid_at") or "-",
        }
        for fine in db["fines"]
    ]


@app.get("/fines")
def get_fines(q: Optional[str] = None, db=Depends(get_db)):
    rows = build_fine_rows(db)
    rows = [item for item in rows if matches_query(item, q, ["id", "member", "title", "amount", "status", "created_at", "payment_method", "paid_at"])]
    return sorted(rows, key=lambda item: item["id"], reverse=True)


@app.post("/fines")
def add_fine(payload: FineCreate, db=Depends(get_db)):
    if not any(item["id"] == payload.member_id for item in db["members"]):
        raise HTTPException(status_code=404, detail="Member not found")
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    fine = {
        "id": next_id(db["fines"]),
        "member_id": payload.member_id,
        "title": require_text(payload.title, "Reason"),
        "amount": payload.amount,
        "status": payload.status or "Pending",
        "created_at": date.today().isoformat(),
        "payment_method": "Cash" if payload.status == "Completed" else None,
        "paid_at": date.today().isoformat() if payload.status == "Completed" else None,
    }
    db["fines"].append(fine)
    save_data(db)
    return fine


@app.put("/fines/{fine_id}")
def update_fine(fine_id: int, payload: FineCreate, db=Depends(get_db)):
    fine = next((item for item in db["fines"] if item["id"] == fine_id), None)
    if not fine:
        raise HTTPException(status_code=404, detail="Fine not found")
    if not any(item["id"] == payload.member_id for item in db["members"]):
        raise HTTPException(status_code=404, detail="Member not found")
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    fine.update({
        "member_id": payload.member_id,
        "title": require_text(payload.title, "Reason"),
        "amount": payload.amount,
        "status": payload.status or fine.get("status", "Pending"),
    })
    if fine["status"] == "Completed":
        fine["payment_method"] = fine.get("payment_method") or "Cash"
        fine["paid_at"] = fine.get("paid_at") or date.today().isoformat()
    else:
        fine["payment_method"] = None
        fine["paid_at"] = None
    save_data(db)
    return fine


@app.delete("/fines/{fine_id}")
def delete_fine(fine_id: int, db=Depends(get_db)):
    fine = next((item for item in db["fines"] if item["id"] == fine_id), None)
    if not fine:
        raise HTTPException(status_code=404, detail="Fine not found")
    db["fines"] = [item for item in db["fines"] if item["id"] != fine_id]
    save_data(db)
    return {"deleted": True, "id": fine_id}


@app.post("/fines/{fine_id}/pay")
def pay_fine(fine_id: int, payload: PaymentCreate = PaymentCreate(), db=Depends(get_db)):
    fine = next((item for item in db["fines"] if item["id"] == fine_id), None)
    if not fine:
        raise HTTPException(status_code=404, detail="Fine not found")
    fine["status"] = "Completed"
    fine["payment_method"] = payload.method or "Cash"
    fine["paid_at"] = date.today().isoformat()
    save_data(db)
    return fine


@app.get("/attendance")
def get_attendance(q: Optional[str] = None, db=Depends(get_db)):
    rows = db.get("attendance", [])
    return [item for item in rows if matches_query(item, q, ["id", "member_id", "member_name", "course", "entry_time", "exit_time", "date", "status"])]


@app.post("/attendance")
def add_attendance(payload: AttendanceCreate, db=Depends(get_db)):
    member = next((item for item in db["members"] if item["id"] == payload.member_id), None) if payload.member_id else None
    if payload.member_id and not member:
        raise HTTPException(status_code=404, detail="Member not found")
    status = require_text(payload.status or "Present", "Attendance status")
    if status not in {"Present", "Absent"}:
        raise HTTPException(status_code=400, detail="Attendance status must be Present or Absent")
    attendance = {
        "id": next_id(db.setdefault("attendance", [])),
        "member_id": payload.member_id,
        "member_name": member["name"] if member else require_text(payload.member_name or "", "Member name"),
        "course": require_text(payload.course, "Course"),
        "entry_time": payload.entry_time or "",
        "exit_time": payload.exit_time or "",
        "date": payload.attendance_date.isoformat(),
        "status": status,
    }
    db["attendance"].append(attendance)
    save_data(db)
    return attendance


@app.put("/attendance/{attendance_id}")
def update_attendance(attendance_id: int, payload: AttendanceCreate, db=Depends(get_db)):
    existing = next((item for item in db.get("attendance", []) if item["id"] == attendance_id), None)
    if not existing:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    member = next((item for item in db["members"] if item["id"] == payload.member_id), None) if payload.member_id else None
    if payload.member_id and not member:
        raise HTTPException(status_code=404, detail="Member not found")
    status = require_text(payload.status or "Present", "Attendance status")
    if status not in {"Present", "Absent"}:
        raise HTTPException(status_code=400, detail="Attendance status must be Present or Absent")
    existing.update({
        "member_id": payload.member_id,
        "member_name": member["name"] if member else require_text(payload.member_name or "", "Member name"),
        "course": require_text(payload.course, "Course"),
        "entry_time": payload.entry_time or "",
        "exit_time": payload.exit_time or "",
        "date": payload.attendance_date.isoformat(),
        "status": status,
    })
    save_data(db)
    return existing


@app.delete("/attendance/{attendance_id}")
def delete_attendance(attendance_id: int, db=Depends(get_db)):
    existing = next((item for item in db.get("attendance", []) if item["id"] == attendance_id), None)
    if not existing:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    db["attendance"] = [item for item in db.get("attendance", []) if item["id"] != attendance_id]
    save_data(db)
    return {"deleted": True, "id": attendance_id}








@app.get("/dashboard", response_model=DashboardResponse)
def dashboard(db=Depends(get_db)):
    available_books = len([item for item in db["books"] if item["status"] == "Available"])
    issued_books = len([item for item in db["books"] if item["status"] == "Issued"])
    pending_fines = sum(float(item["amount"]) for item in db["fines"] if item["status"] == "Pending")
    active_issues = len([item for item in db["issues"] if not item.get("returned")])

    return {
        "activeBooks": available_books,
        "members": len(db["members"]),
        "booksIssued": max(issued_books, active_issues),
        "pendingFines": f"${pending_fines:.2f}",
        "reports": [
            {"label": "Total Issues", "value": len(db["issues"])},
            {"label": "Attendance Records", "value": len(db.get("attendance", []))},
            {"label": "Pending Returns", "value": active_issues},
            {"label": "Pending Fines", "value": len([item for item in db["fines"] if item["status"] == "Pending"])},
        ],
    }


@app.get("/reports")
def get_reports(q: Optional[str] = None, db=Depends(get_db)):
    pending_fines = len([item for item in db["fines"] if item["status"] == "Pending"])
    rows = [
        {"label": "Total Books", "value": len(db["books"])},
        {"label": "Total Members", "value": len(db["members"])},
        {"label": "Attendance Records", "value": len(db.get("attendance", []))},
        {"label": "Issued Books", "value": len([item for item in db["issues"] if not item.get("returned")])},
        {"label": "Total Issues", "value": len(db["issues"])},
        {"label": "Completed Transactions", "value": len([item for item in db["issues"] if item.get("returned")])},
        {"label": "Pending Fines", "value": pending_fines},
    ]
    rows.extend(db.get("reports", []))
    return [item for item in rows if matches_query(item, q, ["id", "label", "value", "type"])]


@app.post("/reports")
def add_report(payload: ReportCreate, db=Depends(get_db)):
    report = {
        "id": next_id(db.setdefault("reports", [])),
        "label": require_text(payload.label, "Report label"),
        "value": payload.value,
        "type": "Custom",
        "created_at": date.today().isoformat(),
    }
    db["reports"].append(report)
    save_data(db)
    return report


@app.put("/reports/{report_id}")
def update_report(report_id: int, payload: ReportCreate, db=Depends(get_db)):
    report = next((item for item in db.get("reports", []) if item["id"] == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Custom report not found")
    report.update({
        "label": require_text(payload.label, "Report label"),
        "value": payload.value,
    })
    save_data(db)
    return report


@app.delete("/reports/{report_id}")
def delete_report(report_id: int, db=Depends(get_db)):
    report = next((item for item in db.get("reports", []) if item["id"] == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Custom report not found")
    db["reports"] = [item for item in db.get("reports", []) if item["id"] != report_id]
    save_data(db)
    return {"deleted": True, "id": report_id}


@app.get("/search")
def global_search(q: Optional[str] = None, db=Depends(get_db)):
    query = (q or "").strip()
    if not query:
        return []

    report_rows = get_reports(q=None, db=db)
    sources = [
        ("Books", "/books", get_books(q=query, db=db), ["title", "author", "category", "status"]),
        ("Members", "/members", get_members(q=query, db=db), ["name", "email", "phone", "membership"]),
        ("Attendance", "/attendance", get_attendance(q=query, db=db), ["member_name", "course", "date", "status"]),
        ("Payments", "/fines", get_fines(q=query, db=db), ["member", "title", "amount", "status"]),
        ("Reports", "/reports", [item for item in report_rows if matches_query(item, query, ["id", "label", "value", "type"])], ["label", "value", "type"]),
    ]

    results = []
    for module, route, rows, fields in sources:
        for row in rows[:8]:
            title = next((str(row.get(field)) for field in fields if row.get(field)), f"{module} #{row.get('id', '')}")
            subtitle = " | ".join(str(row.get(field)) for field in fields[1:] if row.get(field))
            results.append({
                "module": module,
                "title": title,
                "subtitle": subtitle,
                "route": f"{route}?search={quote(query)}",
            })
    return results[:25]


@app.get("/health")
def health_check():
    return {"status": "Backend is running", "database": str(DATA_FILE)}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=5000, reload=True)
