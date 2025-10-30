import React, { useState } from 'react';
import { LogIn, Lock, Zap } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent } from '../ui/card';
import { useApp } from '../../context/AppContext';
import { authService } from '../../lib/services/auth.service';
import { RLSErrorScreen } from '../errors/RLSErrorScreen';

interface UnifiedLoginScreenProps {
  onLogin: () => void;
}

export function UnifiedLoginScreen({ onLogin }: UnifiedLoginScreenProps) {
  const { setCurrentUser, setTenantId } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rlsError, setRlsError] = useState<any>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Validate inputs
      if (!username.trim()) {
        setError('Please enter your username');
        setIsLoading(false);
        return;
      }

      if (!password) {
        setError('Please enter your password');
        setIsLoading(false);
        return;
      }

      console.log('[Login] Attempting unified login...');
      const result = await authService.unifiedLogin(username.trim(), password);

      if (result.user && result.userType && result.tenantId) {
        console.log('[Login] ✅ Login successful!');
        console.log('[Login] User type:', result.userType);
        console.log('[Login] User name:', result.user.name);
        console.log('[Login] Tenant ID:', result.tenantId);

        // Set user with appropriate role
        const appUser = {
          id: result.user.id,
          name: result.user.name,
          role: result.userType === 'super_admin' ? 'super_admin' as const : 
                result.userType === 'admin' ? 'super_admin' as const : 
                'staff' as const,
          pin: result.user.pin,
          isActive: true,
        };

        setCurrentUser(appUser);
        setTenantId(result.tenantId);
        onLogin();
      } else {
        console.log('[Login] ❌ Invalid credentials');
        setError('Invalid credentials. Please try again.');
        setPassword('');
      }
    } catch (error: any) {
      console.error('[Login] Error:', error);
      
      // Check for RLS error
      if (error?.code === '42501') {
        setRlsError(error);
        setIsLoading(false);
        return;
      }
      
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  // Show RLS error screen if RLS error occurred
  if (rlsError) {
    return (
      <RLSErrorScreen 
        error={rlsError}
        onDismiss={() => {
          setRlsError(null);
          setUsername('');
          setPassword('');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #21A6C3 0%, #1E293B 100%)' }}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: '#F9B233' }}></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 rounded-full opacity-10" style={{ backgroundColor: '#22C55E' }}></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 rounded-full opacity-5" style={{ backgroundColor: '#FFFFFF' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 shadow-2xl relative" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="absolute inset-0 rounded-full animate-pulse" style={{ backgroundColor: '#21A6C3', opacity: 0.2 }}></div>
            <span className="text-5xl relative z-10">⚽</span>
          </div>
          <h1 className="text-4xl mb-3 text-white">Game Village</h1>
          <p className="text-lg text-white opacity-90">Management System</p>
        </div>

        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur">
          <CardContent className="pt-8 pb-8 px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                <Zap className="h-5 w-5" style={{ color: '#21A6C3' }} />
              </div>
              <div>
                <h2 className="text-xl" style={{ color: '#1E293B' }}>Welcome Back</h2>
                <p className="text-sm" style={{ color: '#64748B' }}>Sign in to your account</p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Username Field */}
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm" style={{ color: '#1E293B' }}>Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  onKeyPress={handleKeyPress}
                  className="h-12 border-2 focus:border-[#21A6C3] transition-colors"
                  autoFocus
                  autoComplete="username"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm" style={{ color: '#1E293B' }}>Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    onKeyPress={handleKeyPress}
                    className="pl-10 h-12 border-2 focus:border-[#21A6C3] transition-colors"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="text-sm p-3 rounded-lg animate-shake" style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                  {error}
                </div>
              )}

              {/* Login Button */}
              <Button 
                onClick={handleLogin} 
                className="w-full h-12 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: '#21A6C3' }}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-5 w-5" />
                    Sign In
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-white opacity-75">
            Secure access to your dashboard
          </p>
        </div>
      </div>
    </div>
  );
}
