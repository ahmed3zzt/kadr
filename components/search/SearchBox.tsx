"use client";

import { Clock3, Film, Search, Trash2, Tv, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { SearchResult } from "@/types/media";
import styles from "./SearchBox.module.css";

const HISTORY_KEY = "kadr:search-history";

function readHistory(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, 8)
      : [];
  } catch {
    return [];
  }
}

function saveHistory(query: string): string[] {
  const next = [query, ...readHistory().filter((item) => item !== query)].slice(0, 8);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Search still works when storage is unavailable.
  }
  return next;
}

function resultHref(result: SearchResult): string {
  return result.resultType === "person"
    ? `/person/${result.id}`
    : `/${result.mediaType}/${result.id}`;
}

export function SearchBox({ large = false, initialQuery = "" }: { large?: boolean; initialQuery?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setHistory(readHistory()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search failed");
        const data = (await response.json()) as { results?: SearchResult[] };
        setResults(data.results ?? []);
        setOpen(true);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setHistory(saveHistory(trimmed));
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function clearHistory() {
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore unavailable storage.
    }
    setHistory([]);
  }

  const showHistory = open && query.trim().length < 2 && history.length > 0;
  const showResults = open && query.trim().length >= 2;

  return (
    <div ref={rootRef} className={`${styles.root} ${large ? styles.large : ""}`}>
      <form className={styles.form} onSubmit={submit} role="search">
        <Search size={large ? 22 : 18} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="ابحث عن فيلم أو مسلسل أو ممثل…"
          aria-label="البحث في كادر"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            aria-label="مسح البحث"
          >
            <X size={17} aria-hidden="true" />
          </button>
        ) : null}
        {large ? <button className={styles.submit} type="submit">بحث</button> : null}
      </form>

      {showHistory ? (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <strong>عمليات بحث سابقة</strong>
            <button type="button" onClick={clearHistory}>
              <Trash2 size={15} aria-hidden="true" />
              مسح
            </button>
          </div>
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className={styles.historyItem}
              onClick={() => {
                setQuery(item);
                setOpen(false);
                router.push(`/search?q=${encodeURIComponent(item)}`);
              }}
            >
              <Clock3 size={16} aria-hidden="true" />
              {item}
            </button>
          ))}
        </div>
      ) : null}

      {showResults ? (
        <div className={styles.dropdown} aria-live="polite">
          {loading ? <p className={styles.message}>جاري البحث…</p> : null}
          {!loading && results.length === 0 ? (
            <p className={styles.message}>لا توجد اقتراحات مطابقة.</p>
          ) : null}
          {results.map((result) => {
            const title = result.resultType === "person" ? result.name : result.title;
            const image = result.resultType === "person" ? result.profileUrl : result.posterUrl;
            const subtitle =
              result.resultType === "person"
                ? result.knownForDepartment || "شخص"
                : `${result.mediaType === "movie" ? "فيلم" : "مسلسل"}${result.year ? ` · ${result.year}` : ""}`;
            const Icon = result.resultType === "person" ? UserRound : result.mediaType === "movie" ? Film : Tv;

            return (
              <Link
                key={`${result.mediaType}-${result.id}`}
                className={styles.result}
                href={resultHref(result)}
                onClick={() => {
                  setHistory(saveHistory(query.trim()));
                  setOpen(false);
                }}
              >
                <span className={styles.thumb}>
                  {image ? <Image src={image} alt="" fill sizes="3rem" /> : <Icon size={20} aria-hidden="true" />}
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{subtitle}</small>
                </span>
              </Link>
            );
          })}
          {results.length > 0 ? (
            <button type="button" className={styles.allResults} onClick={submit}>
              عرض كل النتائج
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
