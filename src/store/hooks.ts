import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import type {AppDispatch, RootState} from './store';

/** Typed dispatch hook — use instead of plain `useDispatch`. */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/** Typed selector hook — use instead of plain `useSelector`. */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
