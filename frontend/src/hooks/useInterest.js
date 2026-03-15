import { useState } from 'react';
import { submitInterest } from '../services/api';

export const useInterest = () => {
  const [state, setState] = useState({
    loading: false,
    success: false,
    error: null,
  });

  const submit = async ({ name, email, selectedStep }) => {
    setState({ loading: true, success: false, error: null });
    try {
      const data = await submitInterest({ name, email, selectedStep });
      setState({ loading: false, success: true, error: null, message: data.message });
      return data;
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Something went wrong. Please try again.';
      setState({ loading: false, success: false, error: errorMsg });
      throw err;
    }
  };

  const reset = () => setState({ loading: false, success: false, error: null });

  return { ...state, submit, reset };
};
