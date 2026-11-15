import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

type Props = {
  title: string;
  message: string;
  blocked?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDialog({ title, message, blocked = false, onCancel, onConfirm }: Props) {
  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="xs" aria-labelledby="confirm-title">
      <DialogTitle id="confirm-title">{title}</DialogTitle>
      <DialogContent>
        {blocked ? <Alert severity="warning">{message}</Alert> : <DialogContentText>{message}</DialogContentText>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} autoFocus>Отмена</Button>
        <Button color="error" variant="contained" disabled={blocked} onClick={onConfirm}>Удалить</Button>
      </DialogActions>
    </Dialog>
  );
}
