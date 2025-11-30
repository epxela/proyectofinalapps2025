const User = require("../models/User");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePhoto = async (req, res) => {
  try {
    const { image_base64 } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    const buffer = Buffer.from(image_base64, "base64");
    user.profile_image = buffer;
    await user.save();

    res.json({ message: "Imagen de perfil actualizada correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPhoto = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user || !user.profile_image)
      return res.status(404).json({ error: "Imagen no encontrada" });

    const base64Image = user.profile_image.toString("base64");
    res.json({ image_base64: base64Image });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
