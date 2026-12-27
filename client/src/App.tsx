import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import BookDetails from "./pages/books/BookDetails";
import { EditBook, NewBook } from "./pages/books/BookFormPages";
import BookList from "./pages/books/BookList";
import BorrowDetails from "./pages/borrowRecords/BorrowDetails";
import { EditBorrow, NewBorrow } from "./pages/borrowRecords/BorrowFormPages";
import BorrowList from "./pages/borrowRecords/BorrowList";
import Dashboard from "./pages/Dashboard";
import MemberDetails from "./pages/members/MemberDetails";
import { EditMember, NewMember } from "./pages/members/MemberFormPages";
import MemberList from "./pages/members/MemberList";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />

        <Route path="books" element={<BookList />} />
        <Route path="books/new" element={<NewBook />} />
        <Route path="books/:id" element={<BookDetails />} />
        <Route path="books/:id/edit" element={<EditBook />} />

        <Route path="members" element={<MemberList />} />
        <Route path="members/new" element={<NewMember />} />
        <Route path="members/:id" element={<MemberDetails />} />
        <Route path="members/:id/edit" element={<EditMember />} />

        <Route path="borrow-records" element={<BorrowList />} />
        <Route path="borrow-records/new" element={<NewBorrow />} />
        <Route path="borrow-records/:id" element={<BorrowDetails />} />
        <Route path="borrow-records/:id/edit" element={<EditBorrow />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
