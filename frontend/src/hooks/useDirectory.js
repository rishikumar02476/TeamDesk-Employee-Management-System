import { useEffect, useState } from "react";

import {
  loadDirectory,
  errorMessage,
} from "../services/employeeService";

// ==========================================
// EMPLOYEE DIRECTORY CUSTOM HOOK
// ==========================================

function useDirectory(
  enabled = true,
  admin = false,
  deleted = false
) {
  // Refresh Version

  const [version, setVersion] = useState(0);

  // Employee Directory State

  const [state, setState] = useState({
    rows: [],
    loading: enabled,
    error: "",
  });

  // ==========================================
  // FETCH EMPLOYEES FROM BACKEND
  // ==========================================

  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Cancel previous API request when needed

    const controller = new AbortController();

    const signal = controller.signal;

    // Start Loading

    setState({
      rows: [],
      loading: true,
      error: "",
    });

    // Fetch Employee Data

    async function fetchEmployees() {
      try {
        const employees = await loadDirectory({
          admin,
          deleted,
          signal,
        });

        // Prevent updates after cancellation

        if (signal.aborted) {
          return;
        }

        // Successfully Loaded

        setState({
          rows: employees,
          loading: false,
          error: "",
        });

      } catch (error) {
        // Ignore cancelled requests

        if (signal.aborted) {
          return;
        }

        // Handle Backend Error

        setState({
          rows: [],
          loading: false,
          error: errorMessage(error),
        });
      }
    }

    fetchEmployees();

    // Cleanup Function

    return () => {
      controller.abort();
    };

  }, [enabled, admin, deleted, version]);

  // ==========================================
  // REFRESH EMPLOYEE DIRECTORY
  // ==========================================

  function reload() {
    setVersion((previous) => previous + 1);
  }

  // ==========================================
  // RETURN DIRECTORY INFORMATION
  // ==========================================

  return {
    rows: enabled ? state.rows : [],
    loading: enabled && state.loading,
    error: enabled ? state.error : "",
    reload,
  };
}

export default useDirectory;