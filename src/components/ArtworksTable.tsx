import { useEffect, useState, useMemo, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { fetchPage } from "../api";
import { Artwork } from "../types";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";


type Props = {
  selectedMap: Map<number, Artwork>;
  setSelectedMap: React.Dispatch<React.SetStateAction<Map<number, Artwork>>>;
};

const PAGE_SIZE = 10;

export default function ArtworksTable({ selectedMap, setSelectedMap }: Props) {
  const [rows, setRows] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsToSelect, setRowsToSelect] = useState<number | null>(null);
  const op = useRef<OverlayPanel>(null);

  const selectionForCurrentPage = useMemo(
    () => rows.filter((r) => selectedMap.has(r.id)),
    [rows, selectedMap]
  );

  const loadData = async (pageNum: number) => {
    setLoading(true);
    try {
      const res = await fetchPage(pageNum, PAGE_SIZE);
      setRows(res.data);
      setTotalRecords(res.total);
      setPage(res.page);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
  }, []);

  const onPage = (event: any) => {
    const newPage = event.page ? event.page + 1 : 1;
    loadData(newPage);
  };

  const onSelectionChange = (e: any) => {
    const newMap = new Map(selectedMap);
    rows.forEach((r) => newMap.delete(r.id));
    e.value.forEach((r: Artwork) => newMap.set(r.id, r));
    setSelectedMap(newMap);
  };


  const handleSelectRows = async () => {
    const n = rowsToSelect ?? 0;
    if (n <= 0) {
      op.current?.hide();
      return;
    }

    setLoading(true);
    try {
      const updated = new Map(selectedMap);
      let needed = n;
      let pageNum = page; 
      let lastPageLoaded = page;

      const totalPages = Math.ceil(totalRecords / PAGE_SIZE);

      while (needed > 0 && pageNum <= totalPages) {
        const res = await fetchPage(pageNum, PAGE_SIZE);
        if (!res || res.data.length === 0) break;

        const unselected = res.data.filter((item) => !updated.has(item.id));

        if (unselected.length > 0) {
          const toTake = unselected.slice(0, needed);
          toTake.forEach((item) => updated.set(item.id, item));
          needed -= toTake.length;
          lastPageLoaded = pageNum;
        }
        pageNum++;
      }

      setSelectedMap(updated);

      await loadData(lastPageLoaded);
    } catch (err) {
      console.error("Error selecting rows:", err);
      alert("Something went wrong. Check console.");
    } finally {
      setLoading(false);
      op.current?.hide();
    }
  };


const selectionHeader = () => (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <span></span>
      <i
        className="pi pi-angle-down"
        style={{ cursor: "pointer" }}
        onClick={(e) => op.current?.toggle(e)}
      />
      <OverlayPanel ref={op} showCloseIcon dismissable>
        <div style={{ minWidth: 200, padding: 8 }}>
          <InputNumber
            value={rowsToSelect ?? undefined}
            onValueChange={(e) => setRowsToSelect(e.value ?? null)}
            placeholder="Enter number of rows..."
            className="w-full mb-2"
          />
          <Button
            label="Submit"
            className="p-button-sm p-button-success w-full"
            onClick={handleSelectRows}
          />
        </div>
      </OverlayPanel>
    </div>
  );

  return (
    <DataTable
      value={rows}
      lazy
      paginator
      rows={PAGE_SIZE}
      totalRecords={totalRecords}
      first={(page - 1) * PAGE_SIZE}
      onPage={onPage}
      loading={loading}
      selection={selectionForCurrentPage}
      onSelectionChange={onSelectionChange}
      dataKey="id"
      selectionMode="checkbox"
      responsiveLayout="scroll"
    >
      <Column selectionMode="multiple" header={selectionHeader()} style={{ width: "5rem" }} />
      <Column field="title" header="Title" />
      <Column field="place_of_origin" header="Origin" />
      <Column field="artist_display" header="Artist" />
      <Column field="inscriptions" header="Inscriptions" />
      <Column field="date_start" header="Date Start" />
      <Column field="date_end" header="Date End" />
    </DataTable>
  );
}