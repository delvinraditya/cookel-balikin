import Link from "next/link";

const about = () => {
  return (
    <>
        <h1>About Page</h1>
        <Link href="/">Home</Link>
        <Link href="/components">Components</Link>
    </>
  );
};

export default about;