import {
  useEffect,
  useState,
  useCallback,
} from "react";

function useApiData(
  request,
  params = {},
  enabled = true
) {
  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(enabled);

  const [error, setError] = useState("");

  const [version, setVersion] = useState(0);

  const paramsKey = JSON.stringify(params);

  const reload = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setData(null);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    const signal = controller.signal;

    async function fetchData() {
      try {
        setLoading(true);

        setError("");

        setData(null);

        const response = await request(
          JSON.parse(paramsKey),
          signal
        );

        if (!signal.aborted) {
          setData(response);
        }

      } catch (error) {
        if (!signal.aborted) {
          setError(
            error.response?.data?.message ||
            error.message ||
            "Unable to load information."
          );
        }

      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      controller.abort();
    };

  }, [request, paramsKey, enabled, version]);

  return {
    data,
    loading,
    error,
    reload,
  };
}

export default useApiData;