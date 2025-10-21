import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FormType, Notification } from '../types';

interface UiState {
	isModalOpen: boolean;
	formType: FormType;
	sidebarCollapsed: boolean;
	theme: 'light' | 'dark';
	notifications: Notification[];
}

const initialState: UiState = {
	isModalOpen: false,
	formType: 'Add-folder',
	sidebarCollapsed: false,
	theme: 'light',
	notifications: [],
};

const uiSlice = createSlice({
	name: 'ui',
	initialState,
	reducers: {
		openModal: (state, action: PayloadAction<FormType>) => {
			state.isModalOpen = true;
			state.formType = action.payload;
		},
		closeModal: (state) => {
			state.isModalOpen = false;
		},
		toggleSidebar: (state) => {
			state.sidebarCollapsed = !state.sidebarCollapsed;
		},
		setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
			state.sidebarCollapsed = action.payload;
		},
		setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
			state.theme = action.payload;
		},
		addNotification: (
			state,
			action: PayloadAction<Omit<Notification, 'id' | 'timestamp'>>
		) => {
			const notification: Notification = {
				...action.payload,
				id: Date.now().toString(),
				timestamp: Date.now(),
			};
			state.notifications.push(notification);
		},
		removeNotification: (state, action: PayloadAction<string>) => {
			state.notifications = state.notifications.filter(
				(notification) => notification.id !== action.payload
			);
		},
		clearNotifications: (state) => {
			state.notifications = [];
		},
	},
});

export const {
	openModal,
	closeModal,
	toggleSidebar,
	setSidebarCollapsed,
	setTheme,
	addNotification,
	removeNotification,
	clearNotifications,
} = uiSlice.actions;

export default uiSlice.reducer;
