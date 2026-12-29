"use client";

const components = () => {
  return (
    <>
    <h1>Ini adalah tombol</h1>
      <div className="bg-red-500 p-4 rounded-lg">
        <button onClick={() => alert("Button clicked!")}>Click Me</button>
      </div>
    </>
  );
};

export default components;