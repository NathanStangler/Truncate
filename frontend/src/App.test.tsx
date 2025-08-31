import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'
import App from './App';

vi.mock('./pages/Login', () => ({ default: () => <div>Login</div> }));
vi.mock('./pages/Register', () => ({ default: () => <div>Register</div> }));
vi.mock('./pages/Logout', () => ({ default: () => <div>Logout</div> }));
vi.mock('./pages/Dashboard', () => ({ default: () => <div>Dashboard</div> }));
vi.mock('./pages/Create', () => ({ default: () => <div>Create</div> }));
vi.mock('./pages/Info', () => ({ default: () => <div>Info</div> }));
vi.mock('./pages/Management', () => ({ default: () => <div>Management</div> }));
vi.mock('./pages/Landing', () => ({ default: () => <div>Landing</div> }));
vi.mock('./components/Navigation', () => ({ default: () => <div>Navigation</div> }));
vi.mock('./auth/ProtectedRoute', () => ({
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

describe('App', () => {
    it('should render Navigation', () => {
        render(<App />);
        expect(screen.getByText('Navigation')).toBeInTheDocument();
    });

    it.each([
        ['/', 'Landing'],
        ['/login', 'Login'],
        ['/register', 'Register'],
        ['/dashboard', 'Dashboard'],
        ['/create', 'Create'],
        ['/info/abc123', 'Info'],
        ['/management', 'Management'],
        ['/logout', 'Logout'],
        ['/unknown-route', 'Landing'],
    ])('renders %s and finds "%s"', (route, text) => {
        window.history.pushState({}, '', route);
        render(<App />);
        expect(screen.getByText(text)).toBeInTheDocument();
    });
});
