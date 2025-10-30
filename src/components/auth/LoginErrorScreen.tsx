import React from 'react';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

interface LoginErrorScreenProps {
  username: string;
  errorType: 'no_center' | 'no_password' | 'wrong_password';
  onBack: () => void;
}

export function LoginErrorScreen({ username, errorType, onBack }: LoginErrorScreenProps) {
  const getErrorDetails = () => {
    switch (errorType) {
      case 'no_center':
        return {
          title: 'Sports Center Not Found',
          description: 'No active sports center exists with this username.',
          icon: <AlertCircle className="h-12 w-12" style={{ color: '#F9B233' }} />,
          iconBg: '#FEF3E2',
          reasons: [
            'The username is incorrect',
            'Admin credentials have not been set up yet',
            'The sports center is not in "Active" status',
            'The sports center does not exist in the system',
          ],
          solution: {
            title: 'How to Fix',
            steps: [
              'Ask your Super Admin to login to the Super Admin panel',
              'Navigate to Sports Center Management',
              'Find your center and click "View Details"',
              'Click "Edit Credentials" to set up username and password',
              'Use those credentials to login to the Admin Panel',
            ],
          },
        };
      case 'no_password':
        return {
          title: 'Password Not Set',
          description: 'Admin credentials have not been configured for this center.',
          icon: <ShieldCheck className="h-12 w-12" style={{ color: '#F9B233' }} />,
          iconBg: '#FEF3E2',
          reasons: [
            'The sports center exists but credentials are not set',
            'The Super Admin needs to configure login credentials',
          ],
          solution: {
            title: 'How to Fix',
            steps: [
              'Contact your Super Admin',
              'Ask them to login to the Super Admin panel',
              'They should go to Sports Center Management',
              'Click "View Details" on your center',
              'Click "Edit Credentials" to set username and password',
              'Once set, you can login with those credentials',
            ],
          },
        };
      case 'wrong_password':
      default:
        return {
          title: 'Invalid Credentials',
          description: 'The username or password you entered is incorrect.',
          icon: <AlertCircle className="h-12 w-12" style={{ color: '#DC2626' }} />,
          iconBg: '#FEE2E2',
          reasons: [
            'The password is incorrect',
            'You may have caps lock enabled',
            'Your credentials may have been reset',
          ],
          solution: {
            title: 'How to Fix',
            steps: [
              'Double-check your password and try again',
              'Ensure caps lock is off',
              'Contact your Super Admin if you forgot your password',
              'They can reset it in Sports Center Management',
            ],
          },
        };
    }
  };

  const errorDetails = getErrorDetails();

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#F1F5F9' }}>
      <div className="w-full max-w-2xl">
        <Card className="border-0 shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ backgroundColor: errorDetails.iconBg }}
              >
                {errorDetails.icon}
              </div>
            </div>
            <CardTitle className="text-2xl mb-2">{errorDetails.title}</CardTitle>
            <CardDescription className="text-base">{errorDetails.description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Username Info */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
              <p className="text-sm mb-1" style={{ color: '#64748B' }}>
                Attempted Username
              </p>
              <p className="font-mono" style={{ color: '#1E293B' }}>
                {username}
              </p>
            </div>

            {/* Possible Reasons */}
            <div>
              <h3 className="mb-3" style={{ color: '#1E293B' }}>
                Possible Reasons
              </h3>
              <ul className="space-y-2">
                {errorDetails.reasons.map((reason, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#64748B' }} />
                    <span className="text-sm" style={{ color: '#64748B' }}>
                      {reason}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Solution */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: '#E0F2F7' }}>
              <h3 className="mb-3 flex items-center gap-2" style={{ color: '#21A6C3' }}>
                <ShieldCheck className="h-5 w-5" />
                {errorDetails.solution.title}
              </h3>
              <ol className="space-y-2">
                {errorDetails.solution.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span
                      className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs"
                      style={{ backgroundColor: '#21A6C3', color: 'white' }}
                    >
                      {index + 1}
                    </span>
                    <span className="text-sm pt-0.5" style={{ color: '#0E7490' }}>
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button onClick={onBack} className="flex-1 gap-2" style={{ backgroundColor: '#21A6C3' }}>
                <ArrowLeft className="h-4 w-4" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
