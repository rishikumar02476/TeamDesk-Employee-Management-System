import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  loadDepartments,
  getDepartmentError,
} from "../services/departmentService";

const DepartmentContext = createContext(null);

export function DepartmentProvider({
  children,
  enabled = true,
}) {
  const [records, setRecords] = useState([]);

  const [preferences, setPreferences] =
    useState({});

  const [loading, setLoading] =
    useState(enabled);

  const [error, setError] = useState("");

  const [version, setVersion] = useState(0);

  const reloadDepartments = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    const signal = controller.signal;

    async function fetchDepartments() {
      try {
        setLoading(true);

        setError("");

        const data = await loadDepartments(
          false,
          signal
        );

        if (!signal.aborted) {
          setRecords(data);
        }

      } catch (error) {
        if (!signal.aborted) {
          setRecords([]);

          setError(getDepartmentError(error));
        }

      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDepartments();

    return () => {
      controller.abort();
    };
  }, [enabled, version]);

  // Session-only visual preferences

  function savePreferences(id, data) {
    setPreferences((previous) => ({
      ...previous,
      [id]: data,
    }));
  }

  const departments = enabled
    ? records.map((item) => ({
        ...item,
        color: item.color ?? preferences[item.id]?.color ?? "blue",
        headId: item.headId ?? preferences[item.id]?.headId ?? "",
      }))
    : [];

  return (
    <DepartmentContext.Provider
      value={{
        departments,
        loading: enabled && loading,
        error: enabled ? error : "",
        reloadDepartments,
        savePreferences,
      }}
    >
      {children}
    </DepartmentContext.Provider>
  );
}

export default DepartmentContext;