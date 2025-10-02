import axios from "axios";
import { Artwork } from "./types";

export type PageResponse = {
  data: Artwork[];
  total: number;
  page: number;
  size: number;
};

export async function fetchPage(page: number, size: number): Promise<PageResponse> {
  const resp = await axios.get("https://api.artic.edu/api/v1/artworks", {
    params: { page, limit: size },
  });

  const pagination = resp.data.pagination;

  const artworks: Artwork[] = resp.data.data.map((item: any) => ({
    id: item.id,
    title: item.title,
    place_of_origin: item.place_of_origin,
    artist_display: item.artist_display,
    inscriptions: item.inscriptions,
    date_start: item.date_start,
    date_end: item.date_end,
  }));

  return {
    data: artworks,
    total: pagination.total,
    page: pagination.current_page,
    size: pagination.limit,
  };
}