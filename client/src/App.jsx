import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Landing from "./pages/Landing.jsx";
import Create from "./pages/Create.jsx";
import Share from "./pages/Share.jsx";
import Manage from "./pages/Manage.jsx";
import { Missing, Play, Preview } from "./pages/Play.jsx";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/create" element={<Create />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/s/:id" element={<Play />} />
        <Route path="/share/:id" element={<Share />} />
        <Route path="/manage/:id" element={<Manage />} />
        <Route path="*" element={<Missing />} />
      </Routes>
    </>
  );
}
