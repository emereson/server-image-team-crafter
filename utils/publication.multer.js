import multer from "multer";
import fs from "fs";
import path from "path";
import sharp from "sharp";

const storage = multer.memoryStorage();

const uploadPublication = multer({ storage: storage });

const saveCompressedImage = async (fileBuffer, filename, destinationPath) => {
  const compressedImagePath = path.join(destinationPath, filename);

  try {
    // Crear el directorio si no existe
    if (!fs.existsSync(destinationPath)) {
      fs.mkdirSync(destinationPath, { recursive: true });
    }

    // Comprimir y guardar la imagen
    await sharp(fileBuffer)
      .resize(1200, 900, {
        fit: sharp.fit.inside,
        withoutEnlargement: true,
      })

      .toFormat("jpeg", { quality: 90 })
      .toFile(compressedImagePath);

    return compressedImagePath;
  } catch (error) {
    throw new Error(`Error saving compressed image: ${error.message}`);
  }
};

const handleUploadPublication = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  const extension = path.extname(req.file.originalname);
  const originalName = req.file.originalname.split(extension)[0];
  const cleanedName = originalName.replace(/\s+/g, "-").toLowerCase();
  const filename = `${cleanedName}-${Date.now()}.jpeg`; // Guardar siempre como JPEG
  const destinationPath = "./publications";

  try {
    // Comprimir y guardar la imagen
    const savedPath = await saveCompressedImage(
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

export { uploadPublication, handleUploadPublication };
