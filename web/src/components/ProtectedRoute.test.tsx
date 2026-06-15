import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const mockUseAuth = vi.fn();

vi.mock('../contexts', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('ProtectedRoute', () => {
  it('should show spinner while loading', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, loading: true });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    // Ant Design Spin renders with role="img" or a specific class
    expect(document.querySelector('.ant-spin')).toBeInTheDocument();
  });

  it('should redirect to /login when not authenticated', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, loading: false });

    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    // Navigate component renders nothing visible
    expect(container.innerHTML).toBe('');
  });

  it('should render children when authenticated', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      user: { id: 'u1', email: 'test@test.com', role: 'ADMIN' },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should redirect when user role is not allowed', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      user: { id: 'u1', email: 'staff@test.com', role: 'WAREHOUSE_STAFF' },
      loading: false,
    });

    const { container } = render(
      <MemoryRouter>
        <ProtectedRoute roles={['ADMIN', 'MANAGER'] as any}>
          <div>Admin Only</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Admin Only')).not.toBeInTheDocument();
    expect(container.innerHTML).toBe('');
  });
});
