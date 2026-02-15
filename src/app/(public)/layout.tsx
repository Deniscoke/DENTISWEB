import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidgetPlaceholder from "@/components/ChatWidgetPlaceholder";
import SchemaOrg from "@/components/SchemaOrg";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SchemaOrg />
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <ChatWidgetPlaceholder />
    </>
  );
}
