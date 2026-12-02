import React from "react";
import { Navbar } from "../components/layout/Navbar";
import { Training } from "../components/modules/Training";

export default function TrainingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Training />
    </div>
  );
}