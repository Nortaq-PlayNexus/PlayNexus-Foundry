import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ValidationPanel } from '@/features/forge/ValidationPanel';
import type { ValidationIssue } from '@/lib/forge/types';

describe('ValidationPanel', () => {
  it('shows a clean message when there are no issues', () => {
    render(<ValidationPanel issues={[]} />);
    expect(screen.getByText(/validates cleanly/i)).toBeInTheDocument();
  });

  it('renders error issues with their field', () => {
    const issues: ValidationIssue[] = [
      {
        severity: 'error',
        code: 'required',
        message: 'Server name is required.',
        field: 'serverName',
      },
    ];
    render(<ValidationPanel issues={issues} />);
    expect(screen.getByText('Server name is required.')).toBeInTheDocument();
    expect(screen.getByText(/Field: serverName/i)).toBeInTheDocument();
  });

  it('renders multiple severities with counts', () => {
    const issues: ValidationIssue[] = [
      { severity: 'error', code: 'a', message: 'Error one' },
      { severity: 'warning', code: 'b', message: 'Warning one' },
      { severity: 'info', code: 'c', message: 'Info one' },
    ];
    render(<ValidationPanel issues={issues} />);
    expect(screen.getByText('Errors: 1')).toBeInTheDocument();
    expect(screen.getByText('Warnings: 1')).toBeInTheDocument();
    expect(screen.getByText('Info: 1')).toBeInTheDocument();
  });
});
