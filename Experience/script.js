// Certificate pictures open in a dialog: Enter or Space opens, Escape or Close shuts it.
const certDialog = document.getElementById('cert-modal');
const certImage = document.getElementById('cert-modal-img');
document.querySelectorAll('.cert-open').forEach(button => {
    button.addEventListener('click', () => {
        const thumb = button.querySelector('img');
        certImage.src = thumb.src;
        certImage.alt = thumb.alt;
        certDialog.showModal();
    });
});
// A click anywhere in the open dialog closes it, as before.
certDialog.addEventListener('click', () => certDialog.close());
