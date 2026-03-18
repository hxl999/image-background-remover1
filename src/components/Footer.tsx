import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 py-8 mt-16">
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
        <p>&copy; 2026 BG Remover. All rights reserved.</p>
        <nav className="flex gap-6">
          <Link href="/privacy" className="hover:text-gray-700">Privacy</Link>
          <Link href="/terms" className="hover:text-gray-700">Terms</Link>
          <Link href="/about" className="hover:text-gray-700">About</Link>
        </nav>
      </div>
    </footer>
  );
}
