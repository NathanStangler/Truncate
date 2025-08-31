import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConfirmDialog from './ConfirmDialog';
import { describe, expect, it, vi } from 'vitest';

describe('ConfirmDialog', () => {
    const props = {
        open: true,
        title: 'Test Title',
        description: 'Test Description',
        confirmText: 'Yes',
        onConfirm: vi.fn(),
        onCancel: vi.fn(),
    };

    it('should render the title and description', () => {
        render(<ConfirmDialog {...props} />);
        expect(screen.getByText('Test Title')).toBeInTheDocument();
        expect(screen.getByText('Test Description')).toBeInTheDocument();
        expect(screen.getByText('Yes')).toBeInTheDocument();
        expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('should render no description if undefined', () => {
        render(<ConfirmDialog {...props} description={undefined} />);
        expect(screen.queryByText('Test Description')).not.toBeInTheDocument();
    });

    it('should call onCancel when Cancel button is clicked', () => {
        render(<ConfirmDialog {...props} />);
        fireEvent.click(screen.getByText('Cancel'));
        expect(props.onCancel).toHaveBeenCalled();
    });

    it('should call onConfirm when Confirm button is clicked', () => {
        render(<ConfirmDialog {...props} />);
        fireEvent.click(screen.getByText('Yes'));
        expect(props.onConfirm).toHaveBeenCalled();
    });

    it('should not render the dialog when open is false', () => {
        render(<ConfirmDialog {...props} open={false} />);
        expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
    });
});