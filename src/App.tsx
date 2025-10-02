import { useState } from "react";
import ArtworksTable from "./components/ArtworksTable";
import { Artwork } from "./types";

export default function App() {
  const [selectedMap, setSelectedMap] = useState<Map<number, Artwork>>(new Map());

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Table</h1>
      <ArtworksTable selectedMap={selectedMap} setSelectedMap={setSelectedMap} />
    </div>
  );
}