import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const saveOriginalImage = async (fileBuffer, filename, destinationPath) => {
  const originalImagePath = path.join(destinationPath, filename);

  try {
    // Crear el directorio si no existe
    if (!fs.existsSync(destinationPath)) {
      fs.mkdirSync(destinationPath, { recursive: true });
    }

    // Guardar la imagen sin modificar
    fs.writeFileSync(originalImagePath, fileBuffer);

    return originalImagePath;
  } catch (error) {
    throw new Error(`Error saving original image: ${error.message}`);
  }
};

// Middleware para manejar la subida de archivos
const handleUpload = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  const extension = path.extname(req.file.originalname).toLowerCase(); // Mantener extensión original
  const originalName = path.basename(req.file.originalname, extension);
  const cleanedName = originalName.replace(/\s+/g, "-").toLowerCase();
  const filename = `${cleanedName}-${Date.now()}${extension}`; // Mantener la misma extensión
  const destinationPath = "./images";

  try {
    // Guardar la imagen original
    const savedPath = await saveOriginalImage(
      req.file.buffer,
      filename,
      destinationPath
    );

    req.file.savedPath = path.basename(savedPath);
    next();
  } catch (error) {
    next(error);
  }
};

export { upload, handleUpload };
