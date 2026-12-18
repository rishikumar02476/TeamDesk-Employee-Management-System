import { useState, useEffect } from "react";

import toast from "react-hot-toast";

import api from "../config/api";

import { saveExport } from "../utils/downloadFile";

// ========================================
// REUSABLE API HOOK
// ========================================

export function useRead(path, params = {}) {

  const [version, setVersion] = useState(0);

  const [result, setResult] = useState({});

  const key = JSON.stringify([
    path,
    params,
    version,
  ]);

  useEffect(() => {

    const [url, query] = JSON.parse(key);

    if (!url) return;

    const controller = new AbortController();

    api.get(url, {
      params: query,
      signal: controller.signal,
    })

      .then(({ data }) => {

        if (!controller.signal.aborted) {
          setResult({
            key,
            data,
          });
        }

      })

      .catch((error) => {

        if (!controller.signal.aborted) {

          setResult({
            key,

            error:
              error.response?.data?.message ||
              error.message ||
              "Unable to load data",
          });

        }

      });

    return () => {
      controller.abort();
    };

  }, [key]);

  return {

    ...(result.key === key ? result : {}),

    loading:
      Boolean(path) && key !== result.key,

    reload: () =>
      setVersion((previous) => previous + 1),

  };
}

// ========================================
// LOADING AND ERROR MESSAGE
// ========================================

export function Notice({ query }) {

  if (query.loading) {

    return (
      <div
        role="status"
        className="flex items-center gap-3 py-4 text-slate-600"
      >

        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />

        Loading data...

      </div>
    );
  }

  if (query.error) {

    return (
      <div
        role="alert"
        className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700"
      >

        <p>{query.error}</p>

        <button
          onClick={query.reload}
          className="mt-2 font-semibold underline cursor-pointer"
        >
          Try Again
        </button>

      </div>
    );
  }

  return null;
}

// ========================================
// PDF AND EXCEL DOWNLOAD
// ========================================

export function Download({
  path,
  params = {},
  name,
  type = "xlsx",
  children,
}) {

  const [busy, setBusy] = useState(false);

  async function handleDownload() {

    if (busy) return;

    setBusy(true);

    try {

      const response = await api.get(path, {

        params,

        responseType: "blob",

        timeout: 60000,

      });

      await saveExport(
        response,
        name,
        type
      );

      toast.success("Download started");

    } catch (error) {

      let body = error.response?.data;

      if (body instanceof Blob) {

        try {

          body = JSON.parse(
            await body.text()
          );

        } catch {

          body = null;

        }
      }

      toast.error(
        body?.message ||
        error.message ||
        "Download failed"
      );

    } finally {

      setBusy(false);

    }
  }

  return (
    <button
      type="button"
      className="td-btn"
      disabled={busy}
      onClick={handleDownload}
    >

      {busy ? "Preparing..." : children}

    </button>
  );
}

// ========================================
// STATISTICS CARDS
// ========================================

export function Stats({ items }) {

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-5">

      {Object.entries(items).map(
        ([label, value]) => (

          <div
            key={label}
            className="td-box"
          >

            <p className="text-sm font-medium text-slate-500 mb-3">
              {label}
            </p>

            <strong className="text-xl lg:text-2xl text-slate-900">
              {value ?? "—"}
            </strong>

          </div>

        )
      )}

    </div>
  );
}

// ========================================
// PAGINATION
// ========================================

export function Pager({
  info,
  onPage,
}) {

  if (!info || info.totalPages < 2) {
    return null;
  }

  const page = info.currentPage;

  return (
    <div className="td-row justify-center">

      <button
        className="td-btn"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </button>

      <span className="font-medium text-slate-600">

        {page} / {info.totalPages}

      </span>

      <button
        className="td-btn"
        disabled={page >= info.totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>

    </div>
  );
}

// ========================================
// INDIAN CURRENCY FORMAT
// ========================================

export const money = (amount) => {

  if (amount == null) return "—";

  return (
    "₹" +
    Number(amount).toLocaleString("en-IN")
  );

};

// ========================================
// CURRENT INDIAN MONTH
// ========================================

export const monthNow = () =>

  new Date()
    .toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    })
    .slice(0, 7);