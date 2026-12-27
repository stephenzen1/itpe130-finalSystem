// npm run seed - DELETES all data and inserts sample records.
import { pool } from "../src/db";
import { transaction } from "../src/transaction";

// title, author, isbn, category, copies
const books: [string, string, string, string, number][] = [
  ["Clean Code", "Robert C. Martin", "978-0132350884", "Programming", 3],
  ["The Pragmatic Programmer", "David Thomas and Andrew Hunt", "978-0135957059", "Programming", 2],
  ["Eloquent JavaScript", "Marijn Haverbeke", "978-1593279509", "Programming", 4],
  ["Introduction to Algorithms", "Thomas H. Cormen", "978-0262046305", "Computer Science", 2],
  ["Database System Concepts", "Abraham Silberschatz", "978-0078022159", "Computer Science", 3],
  ["Noli Me Tangere", "Jose Rizal", "978-0143039693", "Filipino Literature", 5],
  ["El Filibusterismo", "Jose Rizal", "978-0143106395", "Filipino Literature", 4],
  ["Dekada '70", "Lualhati Bautista", "978-9712715846", "Filipino Literature", 1],
  ["A Brief History of Time", "Stephen Hawking", "978-0553380163", "Science", 2],
  ["Sapiens", "Yuval Noah Harari", "978-0062316097", "History", 3],
];

// name, email, student id, phone
const members: [string, string, string, string | null][] = [
  ["Juan Dela Cruz", "juan.delacruz@example.com", "2024-0001", "09170000001"],
  ["Maria Santos", "maria.santos@example.com", "2024-0002", "09170000002"],
  ["Jose Reyes", "jose.reyes@example.com", "2024-0003", null],
  ["Ana Garcia", "ana.garcia@example.com", "2024-0004", "09170000004"],
  ["Mark Bautista", "mark.bautista@example.com", "2024-0005", null],
  ["Liza Mendoza", "liza.mendoza@example.com", "2024-0006", "09170000006"],
];

// book id, member id, borrowed (days ago), due (days from today), returned (days ago or null)
// Dates are relative to today, so there are always some overdue loans to show.
const loans: [number, number, number, number, number | null][] = [
  [1, 1, 3, 11, null], // borrowed
  [2, 2, 20, -6, null], // overdue
  [6, 3, 30, -16, 18], // returned
  [8, 4, 2, 12, null], // borrowed (the only copy of this book)
  [3, 1, 25, -11, null], // overdue
  [5, 5, 10, 4, 1], // returned
  [10, 6, 1, 13, null], // borrowed
  [4, 2, 40, -26, 27], // returned
];

async function main(): Promise<void> {
  await transaction(async (client) => {
    await client.query("TRUNCATE borrow_records, books, members RESTART IDENTITY");

    for (const book of books) {
      await client.query(
        "INSERT INTO books (title, author, isbn, category, total_copies) VALUES ($1, $2, $3, $4, $5)",
        book,
      );
    }
    for (const member of members) {
      await client.query("INSERT INTO members (name, email, student_id, phone) VALUES ($1, $2, $3, $4)", member);
    }
    for (const loan of loans) {
      await client.query(
        `INSERT INTO borrow_records (book_id, member_id, borrow_date, due_date, return_date)
         VALUES ($1, $2, CURRENT_DATE - $3::int, CURRENT_DATE + $4::int, CURRENT_DATE - $5::int)`,
        loan,
      );
    }
  });
  console.log(`Seeded ${books.length} books, ${members.length} members, ${loans.length} borrow records.`);
}

main()
  .catch((error: unknown) => {
    console.error("Seeding failed. Did you run npm run db:setup?", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
