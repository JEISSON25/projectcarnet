// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import TopBar from "./components/TopBar";
import Home from "./pages/Home";
import IssueCard from "./pages/IssueCard";
import ListCards from "./pages/ListCards";
import ScanQR from "./pages/ScanQR";
import CardPublic from "./pages/CardPublic";
import NfcRead from "./pages/NfcRead";

export default function App(){
  return (
    <>
      <TopBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/issue" element={<IssueCard />} />
        <Route path="/list" element={<ListCards />} />
        <Route path="/scan" element={<ScanQR />} />
        <Route path="/card/:id" element={<CardPublic />} /> {/* pública: usada por QR */}
        <Route path="/nfc-read" element={<NfcRead />} />
      </Routes>
    </>
  );
}
