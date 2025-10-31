document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');
    const previewContainer = document.getElementById('previewContainer');
    const previewImage = document.getElementById('previewImage');
    const extractBtn = document.getElementById('extractBtn');
    const resultContainer = document.getElementById('resultContainer');
    const resultText = document.getElementById('resultText');
    const copyBtn = document.getElementById('copyBtn');
    const toast = document.getElementById('toast');

    let currentFile = null;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Handle drag-and-drop visual feedback
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('dragover');
        });
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', function(e) {
        const file = e.dataTransfer.files[0];
        handleFile(file);
    });

    // Handle selected files
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

    function handleFile(file) {
        if (file && file.type.startsWith('image/')) {
            currentFile = file;
            previewFile(file);
            extractBtn.disabled = false;
        } else {
            alert('Please select a valid image file.');
            extractBtn.disabled = true;
        }
    }

    function previewFile(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            previewContainer.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    // Handle extract button click
    extractBtn.addEventListener('click', async function() {
        if (!currentFile) {
            alert('Please select an image first.');
            return;
        }

        try {
            extractBtn.disabled = true;
            extractBtn.textContent = 'Processing...';

            // First, upload the file
            const formData = new FormData();
            formData.append('file', currentFile);

            const uploadResponse = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            const uploadResult = await uploadResponse.json();
            if (!uploadResult.success) {
                throw new Error(uploadResult.error || 'Failed to upload file');
            }

            // Then process the image
            const processFormData = new FormData();
            processFormData.append('filepath', uploadResult.filepath);

            const processResponse = await fetch('/extract', {
                method: 'POST',
                body: processFormData
            });

            const processResult = await processResponse.json();
            if (!processResult.success) {
                throw new Error(processResult.error || 'Failed to process image');
            }

            // Display results
            resultText.value = processResult.dialogues.join('\\n');
            resultContainer.style.display = 'block';

        } catch (error) {
            alert(error.message);
        } finally {
            extractBtn.disabled = false;
            extractBtn.textContent = 'Process Image';
        }
    });

    // Handle copy button
    copyBtn.addEventListener('click', function() {
        resultText.select();
        document.execCommand('copy');
        showToast();
    });

    function showToast() {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
});
