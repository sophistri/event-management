import api from './client';
import type { Attendee, AttendeesResponse, EventDetail, EventInput, EventListResponse, MyEventsResponse, RsvpResponse, SavedEvent } from '../types/events'
import type { MyAnalyticsResponse } from '../types/analytics';

export interface ListEventParams{
    q?: string;
    category?: string; 
    upcoming?: 'true' | 'false';
    page?: number;
    limit?: number;
}

export const listEvents = (params: ListEventParams): Promise<EventListResponse> => api.get<EventListResponse>('/events', { params }).then((r) => r.data);
export const getEvent = (id: string): Promise<EventDetail> => api.get<EventDetail>(`/events/${id}`).then((r) => r.data);
export const createEvent = (data: EventInput): Promise<SavedEvent> => api.post<SavedEvent>('/events', data).then((r) => r.data);
export const updateEvent = (id: string, data: EventInput): Promise<SavedEvent> => api.put<SavedEvent>(`/events/${id}`, data).then((r) => r.data);
export const deleteEvent = (id: string): Promise<void> => api.delete(`/events/${id}`).then(() => undefined);

// Registration. rsvp / cancelRsvp resolve to { attendeeCount, isRegistered }.
export const rsvp = (id: string): Promise<RsvpResponse> => api.post<RsvpResponse>(`/events/${id}/rsvp`).then((r) => r.data);
export const cancelRsvp = (id: string): Promise<RsvpResponse> => api.delete<RsvpResponse>(`/events/${id}/rsvp`).then((r) => r.data);

// Organizer only. Resolves to an array of { _id, name, username, registeredAt }.
export const listAttendees = (id: string): Promise<Attendee[]> => api.get<AttendeesResponse>(`/events/${id}/attendees`).then((r) => r.data.attendees);

// Dashboards. Both resolve to { events: [...] }.
export const myEvents = (): Promise<MyEventsResponse> => api.get<MyEventsResponse>("/me/events").then((r) => r.data);
export const myRegistrations = (): Promise<MyEventsResponse> => api.get<MyEventsResponse>("/me/registrations").then((r) => r.data);
export const myAnalytics = (): Promise<MyAnalyticsResponse> => api.get<MyAnalyticsResponse>("/me/analytics").then((r) => r.data);