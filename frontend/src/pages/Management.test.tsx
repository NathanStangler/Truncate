import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'
import Management from './Management';
import { vi, describe, it, expect } from 'vitest';

vi.mock('./UrlManagement', () => ({
    default: () => <div>UrlManagement</div>,
}));

vi.mock('./UserManagement', () => ({
    default: () => <div>UserManagement</div>,
}));

describe('Management', () => {
    it('should render the title', () => {
        render(<Management />);
        expect(screen.getByText('Management')).toBeInTheDocument();
        expect(screen.getByText('Administer Users and URLs')).toBeInTheDocument();
    });

    it('should render the tabs', () => {
        render(<Management />);
        expect(screen.getByRole('tab', { name: "URL Management" })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: "User Management" })).toBeInTheDocument();
    });

    it('should render UserManagement when tab is clicked', () => {
        render(<Management />);
        fireEvent.click(screen.getByRole('tab', { name: "User Management" }));
        expect(screen.getByText('UserManagement')).toBeInTheDocument();
        expect(screen.queryByText('UrlManagement')).not.toBeInTheDocument();
    });
});