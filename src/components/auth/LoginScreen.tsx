import React, { useState } from 'react';
import { LogIn, Hash, Shield, User, Users, Lock } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useApp } from '../../context/AppContext';
import { authService, AdminLoginError } from '../../lib/services/auth.service';
import { supabase } from '../../lib/supabase';
import { RLSErrorScreen } from '../errors/RLSErrorScreen';
import { LoginErrorScreen } from './LoginErrorScreen';

interface LoginScreenProps {
  onLogin: () => void;
}

type LoginRole = 'super_admin' | 'admin' | 'staff';
type LoginErrorType = 'no_center' | 'no_password' | 'wrong_password' | null;

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const { setCurrentUser, setTenantId } = useApp();
  const [selectedRole, setSelectedRole] = useState<LoginRole | null>(null);
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rlsError, setRlsError] = useState<any>(null);
  const [loginError, setLoginError] = useState<{ type: LoginErrorType; username: string } | null>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      if (selectedRole === 'super_admin') {
        // Super Admin login with PIN
        if (pin.length !== 6) {
          setError('Please enter a 6-digit PIN');
          setIsLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('super_admins')
          .select('*')
          .eq('pin', pin)
          .single();

        if (error || !data) {
          setError('Invalid Super Admin PIN');
          setPin('');
        } else {
          const appUser = {
            id: data.id,
            name: data.name,
            role: 'super_admin' as const,
            pin: data.pin,
            isActive: true,
          };
          setCurrentUser(appUser);
          setTenantId('super_admin');
          onLogin();
        }
      } else if (selectedRole === 'admin') {
        // Admin login with username and password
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

        try {
          const user = await authService.loginAdminWithUsernamePassword(username.trim(), password);
          
          if (user) {
            const appUser = {
              id: user.id,
              name: user.name,
              role: 'super_admin' as const, // Admin users get super_admin role in app context
              pin: user.pin,
              isActive: user.isActive,
            };
            
            if (user.tenant_id) {
              setTenantId(user.tenant_id);
            }
            
            setCurrentUser(appUser);
            onLogin();
          } else {
            setError('Invalid username or password. If you forgot your password, ask your Super Admin to reset it in Sports Center Management.');
            setPassword('');
          }
        } catch (authError: any) {
          // Check if it's the RLS error
          if (authError?.code === '42501') {
            setRlsError(authError);
            setIsLoading(false);
            return;
          }
          
          // Check if it's a custom AdminLoginError
          if (authError instanceof AdminLoginError) {
            setLoginError({ type: authError.errorType, username: username.trim() });
            setIsLoading(false);
            return;
          }
          
          setError('Invalid username or password. If you forgot your password, ask your Super Admin to reset it in Sports Center Management.');
          setPassword('');
        }
      } else {
        // Staff login with username and password only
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

        const user = await authService.loginStaffWithUsernamePassword(username.trim(), password);
        
        if (!user) {
          setError('Invalid username or password. If you forgot your password, contact your Admin to reset it.');
          setPassword('');
        } else {
          const appUser = {
            id: user.id,
            name: user.name,
            role: 'staff' as const,
            pin: user.pin,
            isActive: user.isActive,
          };
          
          if (user.tenant_id) {
            setTenantId(user.tenant_id);
          }
          
          setCurrentUser(appUser);
          onLogin();
        }
      }
    } catch (error) {
      console.error('Login error:', error);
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
          setSelectedRole(null);
          setUsername('');
          setPassword('');
          setPin('');
        }}
      />
    );
  }

  // Show login error screen for specific admin login errors
  if (loginError && loginError.type) {
    return (
      <LoginErrorScreen
        username={loginError.username}
        errorType={loginError.type}
        onBack={() => {
          setLoginError(null);
          setPassword('');
          setError('');
        }}
      />
    );
  }

  if (!selectedRole) {
    // Role selection screen
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F1F5F9' }}>
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4" style={{ backgroundColor: '#21A6C3' }}>
              <span className="text-4xl">⚽</span>
            </div>
            <h1 className="text-3xl mb-2" style={{ color: '#1E293B' }}>Sports Center SaaS</h1>
            <p style={{ color: '#64748B' }}>Select your role to continue</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Super Admin */}
            <Card 
              className="border-2 cursor-pointer hover:shadow-lg transition-all"
              style={{ borderColor: '#21A6C3' }}
              onClick={() => setSelectedRole('super_admin')}
            >
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#E0F2F7' }}>
                  <Shield className="h-8 w-8" style={{ color: '#21A6C3' }} />
                </div>
                <h3 className="mb-2" style={{ color: '#1E293B' }}>Super Admin</h3>
                <p className="text-sm" style={{ color: '#64748B' }}>Manage all sports centers</p>
              </CardContent>
            </Card>

            {/* Admin */}
            <Card 
              className="border-2 cursor-pointer hover:shadow-lg transition-all"
              style={{ borderColor: '#F9B233' }}
              onClick={() => setSelectedRole('admin')}
            >
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#FEF3E2' }}>
                  <User className="h-8 w-8" style={{ color: '#F9B233' }} />
                </div>
                <h3 className="mb-2" style={{ color: '#1E293B' }}>Admin</h3>
                <p className="text-sm" style={{ color: '#64748B' }}>Manage your center</p>
              </CardContent>
            </Card>

            {/* Staff */}
            <Card 
              className="border-2 cursor-pointer hover:shadow-lg transition-all"
              style={{ borderColor: '#22C55E' }}
              onClick={() => setSelectedRole('staff')}
            >
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#DCFCE7' }}>
                  <Users className="h-8 w-8" style={{ color: '#22C55E' }} />
                </div>
                <h3 className="mb-2" style={{ color: '#1E293B' }}>Staff</h3>
                <p className="text-sm" style={{ color: '#64748B' }}>Daily operations</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Login form screen
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F1F5F9' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4" style={{ backgroundColor: '#21A6C3' }}>
            <span className="text-4xl">⚽</span>
          </div>
          <h1 className="text-3xl mb-2" style={{ color: '#1E293B' }}>Sports Center SaaS</h1>
          <p style={{ color: '#64748B' }}>
            {selectedRole === 'super_admin' ? 'Super Admin' : selectedRole === 'admin' ? 'Admin' : 'Staff'} Login
          </p>
        </div>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              {selectedRole === 'admin' 
                ? 'Enter your username and password to access your center'
                : selectedRole === 'super_admin'
                ? 'Enter your 6-digit PIN to access the app'
                : 'Enter your username and password'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedRole === 'super_admin' ? (
              // Super Admin login with PIN
              <div className="space-y-2">
                <Label htmlFor="pin">PIN Code</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
                  <Input
                    id="pin"
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter your 6-digit PIN"
                    value={pin}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/[^0-9]/g, '');
                      setPin(numericValue);
                      setError('');
                    }}
                    onKeyPress={handleKeyPress}
                    className="pl-10"
                    maxLength={6}
                    autoFocus
                  />
                </div>
              </div>
            ) : (
              // Admin and Staff login with username and password
              <>
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#94A3B8' }} />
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
                      className="pl-10"
                      autoFocus
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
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
                      className="pl-10"
                      autoComplete="current-password"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="text-sm p-3 rounded-lg" style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button 
                onClick={() => {
                  setSelectedRole(null);
                  setPin('');
                  setUsername('');
                  setPassword('');
                  setError('');
                }}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button 
                onClick={handleLogin} 
                className="flex-1 shadow-md"
                style={{ backgroundColor: '#21A6C3' }}
                disabled={isLoading}
              >
                <LogIn className="mr-2 h-4 w-4" />
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
