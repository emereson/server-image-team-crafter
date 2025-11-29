import multer from "multer";
import fs from "fs";
import path from "path";

// Usar almacenamiento en memoria
const storage = multer.memoryStorage();
const uploadVideo = multer({ storage: storage });

const handleUploadVideo = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  const extension = path.extname(req.file.originalname);
  const originalName = req.file.originalname.split(extension)[0];
  const cleanedName = originalName.replace(/\s+/g, "-").toLowerCase();
  const filename = `${cleanedName}-${Date.now()}${extension}`; // Nombre del archivo

  const destinationPath = "./videos";

  // Asegúrate de que el directorio de destino exista
  if (!fs.existsSync(destinationPath)) {
    fs.mkdirSync(destinationPath, { recursive: true });
  }

  try {
    // Guardar el archivo directamente en el sistema de archivos
    const filePath = path.join(destinationPath, filename);
    fs.writeFile(filePath, req.file.buffer, (err) => {
      if (err) {
        return next(err);
      }
      // Guardar la ruta del archivo en req.file
      req.file.savedPath = filePath;
      next();
    });
  } catch (error) {
    next(error);
  }
};

export { uploadVideo, handleUploadVideo };
