import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "POS Terminal - DRAT",
  description: "Point of Sale Interface",
};

export default function POSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-full bg-background overflow-hidden flex flex-col">
       {/* Minimal Header could go here if needed, or include in page */}
      {children}
    </div>
  );
}
