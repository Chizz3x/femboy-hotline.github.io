import {
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';
import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { getUniqueId } from '../../../scripts/unique-id-manager';
import { API_ROUTES } from '../../../routes';
import { Auth } from '../../../utils/auth';

interface UserState {
  user: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
};

export const fetchUser = createAsyncThunk(
  'user/fetchUser',
  async (_, thunkAPI) => {
    const uniqueId = getUniqueId();
    if (!uniqueId)
      throw new Error('No unique ID found');

    const res = await axios.post(
      API_ROUTES.getMe,
      undefined,
      {
        headers: {
          uniqueId,
        },
      },
    );

    if (res.status !== StatusCodes.CREATED)
      throw new Error('Failed to fetch user');
    return res?.data?.data?.user || null;
  },
);

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // logout
    logout: (state) => {
      state.user = null;
    },
    // AuthProvider owns the session check; this mirrors its answer into the
    // store so there is one source of truth for "who is signed in".
    setUserSynced: (
      state,
      action: { payload: any | null },
    ) => {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
  },
  // login and fetch user
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        fetchUser.fulfilled,
        (state, action) => {
          state.user = action.payload;
          state.loading = false;
        },
      )
      .addCase(
        fetchUser.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.error.message ??
            'Failed to load user';
          // A failed refresh must not sign the user out locally: the session
          // is owned by AuthProvider, and only it may null the user. Doing it
          // here is what let the header and the auth context disagree.
        },
      );
  },
});

export const { logout, setUserSynced } =
  userSlice.actions;
