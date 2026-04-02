"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SearchBar } from "@/components/search/search-bar";
import { ItemCard } from "@/components/items/item-card";
import { Search as SearchIcon } from "lucide-react";
import { Item, Room, Location } from "@/types";

export default function SearchPage() {
  const [results, setResults] = useState<(Item & { room?: Room; location?: Location })[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const searchParams = useSearchParams();
  const supabase = createClient();
  const query = searchParams.get("q");

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    if (!query?.trim()) return;

    setLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("items")
        .select("*, rooms(*), locations(*)")
        .eq("user_id", session.user.id)
        .ilike("name", `%${query}%`);

      setResults(data || []);
      setSearched(true);
    } catch (error) {
      console.error("Error searching items:", error);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Search Items</h1>
        <p className="text-slate-500 mt-2">Find items in your inventory</p>
      </div>

      <SearchBar />

      {loading && <div className="text-slate-500">Searching...</div>}

      {searched && !loading && (
        <>
          {query && (
            <div className="text-sm text-slate-600">
              Search results for: <strong>{query}</strong>
            </div>
          )}

          {results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SearchIcon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">
                {query ? "No items found matching your search" : "Enter a search term to get started"}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
