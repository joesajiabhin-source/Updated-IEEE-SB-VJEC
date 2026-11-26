"use client";

import type { MouseEvent } from "react";
import { CalendarDays, Home, Layers, Mail, Users } from "lucide-react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const { toast } = useToast();

  const comingSoon = (name: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    toast({ title: name, description: "Coming soon." });
  };

  const navItems = [
    { name: "Home", link: "#home", icon: <Home className="h-4 w-4" /> },
    { name: "Chapters", link: "#", icon: <Layers className="h-4 w-4" />, onClick: comingSoon("Chapters") },
    { name: "Events", link: "#", icon: <CalendarDays className="h-4 w-4" />, onClick: comingSoon("Events") },
    { name: "Societies", link: "#", icon: <Users className="h-4 w-4" />, onClick: comingSoon("Societies") },
    { name: "Contact", link: "#", icon: <Mail className="h-4 w-4" />, onClick: comingSoon("Contact") },
  ];

  return (
    <FloatingNav
      navItems={navItems}
      className="top-4 border border-black/10 bg-white/90 shadow-md shadow-black/10 backdrop-blur-md"
    />
  );
}
