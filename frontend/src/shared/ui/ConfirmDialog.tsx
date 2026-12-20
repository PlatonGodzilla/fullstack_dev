import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import useAsyncAction from './useAsyncAction';

type Props = {
  title: string;
  message: string;
  blocked?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

export default function ConfirmDialog({ title, message, blocked = false, onCancel, onConfirm }: Props) {
  const { busy, error, run } = useAsyncAction('Не удалось удалить запись. Попробуйте ещё раз.');
  return (
    <Dialog open onClose={busy ? undefined : onCancel} fullWidth maxWidth="xs" aria-labelledby="confirm-title">
      <DialogTitle id="confirm-title">{title}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        {blocked ? <Alert severity="warning">{message}</Alert> : <DialogContentText>{message}</DialogContentText>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={busy} autoFocus>Отмена</Button>
        <Button color="error" variant="contained" disabled={blocked || busy} onClick={() => void run(onConfirm)}>{busy ? 'Удаляем…' : 'Удалить'}</Button>
      </DialogActions>
    </Dialog>
  );
}
