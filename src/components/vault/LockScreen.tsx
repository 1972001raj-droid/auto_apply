import React, { useState } from 'react';
import { Lock, Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { useVaultStore } from '@/store/vaultStore';

export const LockScreen: React.FC = () => {
  const { state, unlock, createVault, error, clearError } = useVaultStore();
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const isNew = state === 'uninitialized';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!passphrase.trim()) {
      setLocalError('Passphrase is required.');
      return;
    }
    if (isNew && passphrase.length < 8) {
      setLocalError('Passphrase must be at least 8 characters.');
      return;
    }
    if (isNew && passphrase !== confirmPassphrase) {
      setLocalError('Passphrases do not match.');
      return;
    }

    setLoading(true);
    try {
      if (isNew) {
        await createVault(passphrase);
      } else {
        await unlock(passphrase);
      }
      setPassphrase('');
      setConfirmPassphrase('');
    } finally {
      setLoading(false);
    }
  };

  const displayError = localError || error;

  return (
    <div className="lock-screen">
      <div className="lock-screen-inner">
        {/* Icon */}
        <div className="lock-icon-wrap">
          <div className="lock-icon-bg">
            <Shield size={40} className="lock-icon" />
          </div>
        </div>

        {/* Title */}
        <div className="lock-header">
          <h1 className="lock-title">
            {isNew ? 'Create Your Vault' : 'Unlock Your Vault'}
          </h1>
          <p className="lock-subtitle">
            {isNew
              ? 'Set a passphrase to encrypt your profile data locally. This passphrase is never sent anywhere.'
              : 'Enter your passphrase to decrypt your locally-stored profile data.'}
          </p>
        </div>

        {/* Security notice */}
        <Card variant="bordered" padding="sm" className="lock-notice">
          <div className="lock-notice-inner">
            <Lock size={14} className="lock-notice-icon" />
            <p className="lock-notice-text">
              Your data is encrypted with AES-GCM and stored only on this device.
              We never see your passphrase or profile.
            </p>
          </div>
        </Card>

        {/* Form */}
        <form onSubmit={handleSubmit} className="lock-form" noValidate>
          <Input
            label="Passphrase"
            type={showPass ? 'text' : 'password'}
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder={isNew ? 'Create a strong passphrase' : 'Enter your passphrase'}
            required
            autoComplete={isNew ? 'new-password' : 'current-password'}
            trailingIcon={
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide passphrase' : 'Show passphrase'}
                className="icon-btn"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />

          {isNew && (
            <Input
              label="Confirm Passphrase"
              type={showPass ? 'text' : 'password'}
              value={confirmPassphrase}
              onChange={(e) => setConfirmPassphrase(e.target.value)}
              placeholder="Repeat your passphrase"
              required
              autoComplete="new-password"
            />
          )}

          {displayError && (
            <div className="lock-error" role="alert">
              <AlertCircle size={16} />
              <span>{displayError}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            fullWidth
            icon={<Lock size={16} />}
          >
            {isNew ? 'Create Vault & Continue' : 'Unlock Vault'}
          </Button>
        </form>

        {isNew && (
          <p className="lock-warning">
            ⚠️ If you forget your passphrase, your encrypted data cannot be recovered.
            Store it safely.
          </p>
        )}
      </div>
    </div>
  );
};
