import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Paper, Stack, TextField } from '@mui/material';
import { register } from './api';
import { ApiError } from '../../shared/api/request';
import type { Credentials } from './api';

type Props = { onLogin: (values: Credentials) => Promise<void> };

export default function AuthForm({ onLogin }: Props) {
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    const values = { username: username.trim(), password };
    if (!/^[a-zA-Z0-9_]{3,32}$/.test(values.username)) {
      setError('Логин: от 3 до 32 символов. Подойдут латинские буквы, цифры и подчёркивание.');
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setError('Пароль должен содержать от 8 до 128 символов.');
      return;
    }
    setBusy(true);
    try {
      if (creating) {
        await register(values);
        setCreating(false);
        setPassword('');
        setNotice('Аккаунт создан. Войдите со своим паролем.');
      } else {
        await onLogin(values);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось связаться с сервером.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Paper className="auth-card" variant="outlined">
      <form onSubmit={submit} noValidate>
        <Stack spacing={2}>
          <h1>{creating ? 'Регистрация' : 'Вход в аккаунт'}</h1>
          <p>Войдите, чтобы открыть расписание семьи.</p>
          {error && <Alert severity="error">{error}</Alert>}
          {notice && <Alert severity="success">{notice}</Alert>}
          <TextField label="Логин" autoComplete="username" value={username} disabled={busy} onChange={(event) => setUsername(event.target.value)} />
          <TextField label="Пароль" type="password" autoComplete={creating ? 'new-password' : 'current-password'} value={password} disabled={busy} onChange={(event) => setPassword(event.target.value)} />
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? 'Подождите…' : creating ? 'Создать аккаунт' : 'Войти'}
          </Button>
          <Button disabled={busy} onClick={() => {
            setCreating(!creating);
            setPassword('');
            setError('');
            setNotice('');
          }}>
            {creating ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться'}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}
