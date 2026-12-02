import React from "react";
import { Navbar } from "../components/layout/Navbar";
import { Home } from "../components/modules/Home";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Home />
    </div>
  );
}
