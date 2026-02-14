// Utility function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
}

// Logout functionality
$(document).ready(function() {
    $('#logoutBtn').on('click', function() {
        $.ajax({
            url: '/api/auth/logout',
            method: 'POST',
            success: function() {
                window.location.href = '/login';
            },
            error: function() {
                window.location.href = '/login';
            }
        });
    });
});

// Make escapeHtml available globally
window.escapeHtml = escapeHtml;
