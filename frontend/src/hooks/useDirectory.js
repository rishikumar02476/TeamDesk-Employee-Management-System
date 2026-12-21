import { useEffect, useState } from "react";

import {
  loadDirectory,
  errorMessage,
} from "../services/employeeService";

function useDirectory(
  enabled = true,
  admin = false,
  deleted = false
) {
  const [version, setVersion] = useState(0);

  const [state, setState] = useState({
    rows: [],
    loading: enabled,
    error: "",
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();

    const signal = controller.signal;

    setState({
      rows: [],
      loading: true,
      error: "",
    });

    async function fetchEmployees() {
      try {
        const employees = await loadDirectory({
          admin,
          deleted,
          signal,
        });

        if (signal.aborted) {
          return;
        }

        setState({
          rows: employees,
          loading: false,
          error: "",
        });

      } catch (error) {
        if (signal.aborted) {
          return;
        }

        setState({
          rows: [],
          loading: false,
          error: errorMessage(error),
        });
      }
    }

    fetchEmployees();

    return () => {
      controller.abort();
    };

  }, [enabled, admin, deleted, version]);

  function reload() {
    setVersion((previous) => previous + 1);
  }

  return {
    rows: enabled ? state.rows : [],
    loading: enabled && state.loading,
    error: enabled ? state.error : "",
    reload,
  };
}

export default useDirectory;