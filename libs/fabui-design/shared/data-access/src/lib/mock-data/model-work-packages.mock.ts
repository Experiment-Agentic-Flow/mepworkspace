/**
 * Model-linked work-package & assembly seed data.
 *
 * HOW TO UPDATE THIS FILE
 * ─────────────────────────
 * 1. Open the app and load the model you want to capture (e.g. "Westminster Pipe Demo 2024.trb").
 * 2. Create / edit work packages and assemblies in the BOM panel until the data looks correct.
 * 3. Open the browser console and run:
 *      `exportStoreSnapshotForModel(panelModelId, workPackages, assemblies)`
 *    This is wired to `window.__exportWpSnapshot()` when running in dev mode.
 *    It prints a paste-ready TypeScript fragment.
 * 4. Copy the output into a scratch file (e.g. "Corsa WP Seed.txt").
 * 5. Replace the matching `build*Seed()` function below:
 *    a. Update the `*_LOOSE` arrays — each array holds the numeric suffixes from
 *       entity ids like `rsMneTzaHKY.trb-1980`. The `westminsterLoose()` helper
 *       expands these into full `IFabItem` children.
 *    b. Update the work-package objects (id, name, color, status, dates, materials, tags).
 *    c. Update the assemblies array (id, name, itemIds, color, materials, workPackageId).
 * 6. Run `nx build fabui-design` to verify — no other files need changing.
 *
 * ADDING A NEW MODEL
 * ──────────────────
 * 1. Create a new `build<Name>Seed(): ModelWpSeed` function following the pattern below.
 * 2. Add it to the `MODEL_WP_SEED` array at the bottom of this section.
 * 3. If the model uses a different entity-id prefix (not `rsMneTzaHKY.trb-`),
 *    write a new loose-builder or parameterize `westminsterLoose`.
 *
 * ARCHITECTURE
 * ────────────
 * - Seeds hydrate the NgRx store via `resolveModelWpSeed()` when the viewer has no
 *   property-set data (dev mode, demo, or offline).
 * - Runtime additions (user-created WPs) are stored in `runtimeExtraByModelKey` and
 *   merged on top via `appendRuntimeFabricationForModel()`.
 * - `exportStoreSnapshotForModel()` serializes live store state back to seed format.
 */

import { IFabItem } from '../models/assembly.model';

const westminsterModelFile = 'Westminster Pipe Demo 2024.trb';

/** Corsa / Trimble linkage for each seeded model. */
export interface ModelWpSeed {
  /** Trimble Connect file id when known; omit or use placeholder when matching by file name only. */
  modelId: string;
  modelFileName: string;
  projectId: string;
  trimbleConnectProjectId?: string;
  /** Actual TC file id for the model (stable across renames). Used as fallback when filename match fails. */
  trimbleFileId?: string;
  workPackages: IFabItem[];
  assemblies: IFabItem[];
}

/*
 * Loose-part entity suffixes per work package.
 * Each number N maps to the viewer entity id `rsMneTzaHKY.trb-N`.
 * The `westminsterLoose()` helper expands these into full IFabItem children.
 * To regenerate: export a store snapshot (see file header), then extract the
 * numeric suffix from each `lc` child's `itemIds[0]`.
 */

// prettier-ignore
const HWS_L4_001_LOOSE: number[] = [
  3748, 3104, 3745, 8253, 3750, 3109, 3753, 8250, 3756, 3114, 3759, 8248, 3919, 3914, 3922, 8469, 3910, 3905, 3913, 3895,
  3902, 8985, 5642, 8996, 5660, 5655, 5663, 8995, 6359, 6354, 6362, 8994, 6375, 6365, 6381, 6370, 6378, 8986, 5849, 9029,
  5844, 9028, 6461, 9126, 5839, 9095, 6259, 6247, 6262, 9031, 6157, 6145, 6160, 9030, 6166, 6150, 6163, 8410, 6138, 6128,
  6141, 6133, 6142, 9090, 6114, 6109, 8409, 3797, 3792, 3800, 8446, 3762, 3598, 3765, 8245, 8033, 7514, 8036, 9399, 7950,
  7942, 7947, 9463, 7988, 7969, 7982, 9462, 7976, 7964, 7979, 9461, 7958, 7953, 7961, 9404, 8024, 8011, 8021, 9403, 8027,
  8016, 8030, 9465, 2777, 2778, 7411, 7416, 7419, 7424, 7427, 9382, 9383, 2895, 7887, 2881, 9458, 7902, 7891, 9460, 7931,
  9464, 9091, 6117, 8315, 603, 3968, 3956, 3965, 8988, 5632, 8987, 3971, 5704, 9378, 7369, 9003, 5709, 9020, 5788, 8999,
  5771, 9004, 5783, 9019, 5719, 9006, 5714, 9005, 5593, 8979, 8392, 5691, 5696, 9002, 9377, 7381, 9375, 7376, 9359, 2735,
  9364, 2730, 9363, 7326, 9357, 2727, 9360, 7321, 9355, 9021, 5795, 8657, 886, 8659, 881, 8658, 4507, 8660, 4512, 8655,
  878, 8661, 4502, 8653, 9018, 5778, 9016, 5766, 9017, 912, 8676, 907, 8675, 5734, 8677, 4555, 8673, 904, 9009, 4550,
  8980, 5588, 8978, 935, 8695, 930, 8694, 4603, 8696, 4608, 8692, 1224, 8697, 4598, 8690, 5607, 8981, 5612, 8711, 958,
  8713, 953, 8712, 4651, 8714, 4656, 8709, 1227, 8715, 4646, 8707, 6749, 6734, 6752, 9203, 6744, 9202, 6739, 9189, 1331,
  9191, 1326, 9190, 6684, 9186, 6679, 9182, 9184, 1323, 6445, 6455, 6458, 9125, 6450, 9124, 1256, 9111, 1251, 9110, 6392,
  9109, 6387, 9112, 6397, 9107, 1248, 9113, 6382, 9105, 6592, 6597, 6600, 9165, 6603, 9160, 6567, 9159, 6562, 9158, 6557,
  9157, 6552, 9180, 6667, 9176, 9181, 1282, 9135, 1277, 9134, 6547, 9136, 6487, 9132, 1274, 9137, 6482, 9130, 1303, 9167,
  1318, 9178, 6535, 9153, 6530, 9149, 9151, 1300, 7991, 7883, 2906, 9466, 8002, 7557, 9402, 2892, 9459, 7911, 8305, 7552,
  9401, 7545, 9457, 7851, 9455, 7840, 9456, 7820, 7807, 9454, 7799, 9400, 8119, 8133, 2957, 2948, 2937, 7791, 2867, 9476,
  8044, 8039, 8047, 9467, 8050, 9447, 2861, 9451, 7781, 9446, 7786, 9448, 9452, 7815, 9475, 2925, 2914, 2934, 9453, 2877,
  8065, 8055, 8068, 9468, 2909, 9472, 8060, 9469, 8076, 8079, 9473, 8082, 9405, 8087, 9407, 7562, 9406, 7572, 9412, 8092,
  8100, 8097, 9474, 8103, 9410, 9411, 8108, 7567, 9408, 7922, 6760, 6755, 6763, 9204, 6791, 9205, 6786, 9207, 6781, 9206,
  6766, 9208, 6771, 9209, 6776, 9283, 7005, 9210, 9282, 7012, 9278, 6986, 9264, 1412, 9269, 1407, 9268, 6953, 9265, 6948,
  9260, 9262, 1404, 9279, 6907, 9243, 1386, 9248, 1381, 9247, 6895, 9241, 1378, 9244, 6890, 9239, 7077, 9306, 7084, 9237,
  1360, 9224, 1355, 9223, 6842, 9222, 6837, 9225, 6847, 9226, 6832, 9218, 9220, 1352, 9307, 7089, 9308, 7099, 9303, 7094,
  9302, 1433, 1448, 9293, 9301, 7034, 9288, 1430, 9290, 7029, 9286, 8472, 5686, 9338, 7216, 9337, 9343, 7250, 9342, 9352,
  9351, 7289, 8997, 7316, 9354, 7311, 9332, 1464, 9319, 1459, 9318, 7141, 9317, 7136, 9320, 7146, 9315, 1456, 9321, 7131,
  9313, 7296, 8598, 808, 8599, 803, 9347, 7267, 9344, 4358, 8596, 800, 4353, 7257, 8617, 834, 8619, 829, 8618, 7228,
  8620, 4406, 8615, 826, 8621, 4401, 8613, 7223, 8637, 860, 8639, 855, 8638, 4454, 8640, 4459, 852, 8641, 4449, 8633,
  659, 2780, 7460, 7465, 9385, 665, 2779, 7430, 7435, 8451, 2781, 7471, 7476, 7479, 9386, 9388, 2782, 7487, 7492, 7495,
  8296, 9387, 638, 3808,
];

// prettier-ignore
const HWR_L4_001_LOOSE: number[] = [
  8251, 3736, 3119, 3733, 8254, 3739, 3124, 3742, 8249, 3950, 3939, 3953, 8247, 3947, 3934, 3944, 8470, 3930, 3925, 3933,
  3129, 5647, 9099, 6310, 8993, 6344, 5650, 6347, 8992, 6338, 5681, 6341, 8991, 6335, 6300, 6353, 6305, 6350, 9100, 6315,
  9101, 6320, 9102, 6325, 9103, 6330, 9027, 6294, 6284, 6291, 9098, 6177, 6172, 6180, 6183, 6186, 9094, 6223, 6218, 6226,
  8142, 6205, 8399, 2786, 2787, 3787, 3843, 3846, 7441, 7446, 7449, 7454, 7647, 8246, 9384, 9092, 6227, 6232, 9478, 8447,
  6189, 9426, 598, 7663, 9425, 9483, 7658, 3003, 2994, 2983, 9484, 7630, 9424, 7625, 9423, 7594, 7605, 7608, 9420, 9093,
  6194, 8313, 602, 5666, 5674, 5677, 8989, 5637, 8990, 3978, 8395, 7408, 7403, 9381, 5699, 9380, 7386, 9022, 5807, 9001,
  5800, 9014, 5754, 9000, 5729, 9008, 5724, 9007, 5600, 8977, 5617, 8982, 5622, 8724, 968, 8723, 4689, 8722, 963, 8721,
  4684, 8720, 4673, 8719, 1230, 8718, 4668, 8706, 4663, 8716, 8984, 5627, 8983, 948, 8705, 4641, 8704, 943, 8703, 4636,
  8702, 4625, 8701, 940, 8700, 4620, 8689, 4615, 8698, 9015, 5761, 9013, 5744, 5749, 8688, 4593, 8687, 925, 8686, 4588,
  8685, 920, 8684, 4583, 8683, 4572, 917, 8682, 4579, 8681, 4567, 8670, 4562, 8679, 9023, 5812, 9024, 899, 8669, 4545,
  8668, 894, 4540, 8667, 8666, 8664, 8665, 891, 4529, 4524, 8652, 4519, 8662, 6713, 6723, 6726, 9201, 6718, 9200, 6729,
  9199, 1341, 9198, 6708, 9197, 1336, 9196, 6703, 9195, 6696, 9193, 1346, 9192, 6691, 9187, 9379, 7398, 9376, 7393, 9374,
  7359, 9373, 7364, 9372, 2745, 9371, 7354, 9370, 2740, 9369, 7349, 9368, 7338, 9367, 2750, 7345, 9365, 7333, 9361, 6466,
  6471, 6474, 9127, 6477, 9128, 6440, 9123, 6435, 9122, 1269, 9121, 6430, 9120, 1264, 9119, 6425, 9118, 6414, 9117, 6421,
  1261, 9116, 6409, 9104, 6404, 9114, 6608, 6616, 6613, 9166, 6619, 9164, 6587, 9163, 6582, 9162, 6577, 9161, 6572, 9148,
  6650, 9179, 6662, 9156, 6674, 9147, 6525, 9146, 1295, 9145, 6520, 9144, 1290, 9143, 6515, 9142, 6504, 9140, 6499, 9129,
  6494, 9138, 9141, 1287, 6511, 9177, 6657, 9175, 6645, 9174, 1313, 9173, 6640, 9172, 1308, 9171, 6635, 9170, 6624, 9169,
  6631, 1349, 9168, 6542, 9154, 8169, 9482, 8155, 9481, 2960, 2971, 9480, 2980, 7680, 7685, 7688, 9429, 7701, 9427, 7706,
  9434, 7696, 9428, 2828, 9433, 7691, 9430, 7770, 9445, 7756, 9444, 7725, 7736, 7739, 9441, 9436, 7742, 9440, 2844, 2833,
  2853, 9439, 7711, 9435, 2856, 9414, 7611, 9419, 2805, 2816, 7582, 9417, 2825, 7577, 9418, 2800, 6801, 6806, 6809, 9213,
  6812, 9211, 6796, 9212, 6827, 9216, 6822, 9215, 6817, 9285, 7017, 9310, 9214, 7104, 7126, 9311, 7121, 9304, 7072, 9305,
  7067, 9300, 1443, 9299, 7062, 9298, 1438, 9297, 7057, 9296, 7046, 9295, 7053, 1453, 9294, 7041, 9291, 9309, 7116, 9238,
  7111, 9236, 6885, 9235, 1373, 9234, 6880, 9233, 1368, 9232, 6875, 9231, 6864, 9230, 6871, 1365, 9229, 6859, 9217, 6854,
  9227, 9284, 7024, 9257, 6993, 9280, 7000, 9277, 9281, 6933, 9259, 6938, 9258, 6943, 9256, 1396, 9255, 6928, 9254, 1391,
  9253, 6923, 9252, 6912, 9251, 6919, 1401, 9249, 6902, 9245, 6801, 6806, 6809, 9213, 6812, 9211, 6796, 9212, 6827, 9216,
  6822, 9215, 6817, 9285, 7017, 9310, 9214, 7104, 7126, 9311, 7121, 9304, 7072, 9305, 7067, 9300, 1443, 9299, 7062, 9298,
  1438, 9297, 7057, 9296, 7046, 9295, 7053, 1453, 9294, 7041, 9291, 9309, 7116, 9238, 7111, 9236, 6885, 9235, 1373, 9234,
  6880, 9233, 1368, 9232, 6875, 9231, 6864, 9230, 6871, 1365, 9229, 6859, 9217, 6854, 9227, 9284, 7024, 9257, 6993, 9280,
  7000, 9277, 9281, 6933, 9259, 6938, 9258, 6943, 9256, 1396, 9255, 6928, 9254, 1391, 9253, 6923, 9252, 6912, 9251, 6919,
  1401, 9249, 6902, 9245, 1422, 9276, 6981, 9275, 1417, 9274, 6976, 9273, 6965, 9272, 1427, 9270, 6960, 9266, 8471, 7194,
  8998, 7199, 9335, 9336, 7233, 9340, 9350, 7272, 9349, 9341, 7306, 9353, 7301, 9333, 7189, 9331, 7184, 9330, 1477, 9329,
  7179, 9328, 1472, 9327, 7174, 9326, 7163, 9325, 7170, 1469, 9324, 7158, 9312, 7153, 9322, 7284, 9348, 7279, 8611, 4396,
  8610, 821, 8609, 4391, 8608, 816, 8607, 4386, 8606, 4375, 8605, 813, 4370, 8604, 8593, 4365, 8602, 7240, 9339, 7245,
  8631, 4444, 8630, 847, 8629, 4439, 8628, 842, 8627, 4434, 8626, 4423, 8625, 4430, 839, 8624, 4418, 8612, 4413, 8622,
  7211, 9334, 7206, 8651, 4497, 8650, 873, 8649, 4492, 8648, 868, 8647, 4487, 8646, 4476, 8645, 865, 8632, 8644, 4471,
  4466, 8642, 647, 2788, 3803, 3849, 3852, 4040, 8449, 8450, 653, 2783, 5817, 5830, 8487, 2784, 5822, 5833, 5836, 9025,
  9389, 2785, 7498, 7506, 9026, 632, 8295, 3818,
];

// prettier-ignore
const VNT_L4_001_LOOSE: number[] = [
  8324, 3345, 8334, 8331, 3358, 3684, 3706, 3703, 8429, 8436, 3672, 3718, 37, 3724, 3721, 3696, 8430, 3676, 3377, 3372,
  8336, 8337, 8339, 8326, 8335, 3365, 8321, 8327, 8328, 3351, 3578, 8402, 3583, 8403, 8401, 3560, 3640, 8380, 3555, 3689,
  3727, 8437, 3730, 34, 36, 3715, 35, 3545, 8435, 3709, 8434, 3655, 3662, 3652, 8431, 3643, 3650, 3712, 8433, 38,
  3680, 3665, 8432, 32, 3668, 33, 8292, 8396, 8427, 3635, 3630, 8426, 8424, 3603, 8414, 3616, 8421, 8425, 8416, 3623,
  8417, 8411, 8418, 3609, 8406, 3588, 8407, 3593, 8405, 8381, 3533, 8379, 3525, 8378, 3538, 8382, 8383, 3340, 8318, 8317,
  8289, 3334, 8389, 3573, 8388, 3567, 8386, 8344, 3515, 8369, 8370, 3502, 8373, 3508, 8374, 3520, 8375,
];

// prettier-ignore
const GAS_L4_001_LOOSE: number[] = [
  9395, 7532, 9398, 2795, 9397, 7537, 7542, 3286, 8299, 3311, 3291, 9392, 7529, 7524, 9393, 2790, 9394, 7519, 9390, 8300,
  3298, 8301, 3303, 8302, 27, 8303, 3308, 16, 8304, 22, 8394, 3550, 8312, 3329, 8311, 3324, 8297,
];

// prettier-ignore
const HWR_L4_002_LOOSE: number[] = [
  9097, 6279, 9033, 5854, 9038, 1238, 9089, 6102, 9078, 6035, 9073, 6023, 9055, 5905, 9032, 5939, 5944, 5973, 9062, 5976,
  9063, 5981, 9064, 5986, 9065, 5991, 9066, 5368, 8905, 5375, 8908, 1139, 8911, 5385, 8459, 5409, 8484, 4025, 8485, 4030,
  8486, 4035, 8460, 8440, 9085, 6096, 9088, 6091, 9087, 6086, 8975, 5583, 8974, 1219, 8973, 5578, 8972, 1213, 8971, 5573,
  8970, 5562, 8969, 5569, 1210, 8968, 5557, 8956, 5552, 8966, 9071, 6018, 9072, 6013, 8933, 5472, 8932, 1170, 8931, 5467,
  8930, 1165, 8929, 5462, 8928, 5451, 8927, 1162, 5458, 8926, 5446, 8914, 5441, 8924, 9054, 5917, 9053, 5912, 8468, 3890,
  8899, 5322, 8898, 8458, 5312, 8454, 3833, 8453, 3828, 8455, 3838, 8467, 3885, 8846, 5130, 8845, 8872, 5217, 8452, 8871,
  5244, 8876, 5249, 8875, 4943, 8769, 4938, 8789, 4933, 8788, 1020, 8787, 4928, 8786, 1015, 8785, 4923, 8784, 4912, 8783,
  1012, 4919, 8782, 4907, 8770, 4902, 8780, 5224, 8870, 5229, 8866, 5200, 8865, 1098, 8864, 5195, 8863, 1093, 8862, 5190,
  8861, 8859, 5179, 8860, 5186, 1090, 5174, 8847, 5169, 8857, 5137, 8844, 5142, 8840, 5113, 8839, 1072, 8838, 5108, 8837,
  1067, 8836, 5103, 8835, 5092, 8833, 5087, 8821, 5082, 8831, 8834, 5099, 1064, 5329, 8897, 5334, 8896, 5307, 8895, 1124,
  8894, 5302, 8893, 1119, 8892, 5297, 8891, 5286, 8890, 1116, 8889, 5281, 8877, 5276, 8887, 8910, 5392, 8465, 3875, 8725,
  4242, 8553, 4247, 8552, 743, 8551, 4237, 8550, 738, 8549, 4232, 8548, 4221, 8547, 735, 4228, 8546, 4216, 8533, 4211,
  8544, 3780, 8439, 4096, 8463, 4101, 8509, 4106, 8508, 691, 8507, 4091, 8506, 685, 8505, 4086, 8504, 4075, 8502, 4070,
  8488, 4065, 8499, 8503, 4082, 682, 8817, 5023, 8816, 8812, 5030, 8532, 4179, 8462, 4174, 8530, 4164, 8529, 717, 8528,
  4159, 8527, 712, 8526, 4154, 8525, 4143, 8524, 4150, 709, 8523, 4138, 8510, 4133, 8521, 5035, 8819, 5040, 8818, 5045,
  8810, 5006, 8809, 1046, 8808, 5001, 8807, 1041, 8806, 4996, 8805, 4985, 8803, 4980, 8790, 4975, 8801, 8804, 1038, 8907,
  1134, 8393, 5380, 4694, 8727, 8728, 4741, 8443, 8737, 5363, 4746, 8731, 8738, 769, 8571, 4295, 8570, 764, 8569, 4290,
  8568, 4279, 8567, 4286, 761, 8566, 4274, 8554, 4269, 8564, 4853, 8767, 8445, 4875, 8740, 4753, 8741, 4763, 8739, 4758,
  8592, 4348, 8591, 795, 8590, 4343, 8589, 790, 8588, 4338, 8587, 4327, 8586, 4334, 787, 8585, 4322, 8572, 4317, 8583,
  4860, 8768, 4870, 8766, 4865, 8762, 4826, 8761, 994, 8760, 4821, 8759, 989, 8758, 4816, 8757, 4805, 8756, 986, 4812,
  8755, 4800, 8742, 4795, 8753, 9077, 6047, 8955, 6042, 9074, 1243, 8953, 6030, 8952, 5525, 8951, 1192, 8950, 5520, 8949,
  5509, 8948, 5516, 1189, 8947, 5504, 8935, 5499, 8945,
];

// prettier-ignore
const HWS_L4_002_LOOSE: number[] = [
  6270, 9096, 6274, 9035, 6254, 9037, 1233, 9036, 5859, 9082, 6064, 9081, 6071, 8976, 6081, 9084, 6076, 9083, 1205, 8963,
  1200, 8962, 5540, 8961, 5535, 8964, 5545, 8965, 5530, 8957, 9067, 5996, 9080, 6052, 9079, 9075, 9068, 9057, 5922, 9034,
  9056, 5947, 5952, 5955, 9059, 5958, 9060, 5963, 9061, 5968, 9058, 3865, 8903, 5351, 8904, 8400, 1129, 8906, 4699, 8729,
  4704, 8730, 4709, 8442, 4714, 8732, 8733, 4721, 8734, 4831, 8764, 8444, 4848, 8735, 4731, 8736, 4736, 8577, 782, 8580,
  777, 8578, 4306, 8581, 4310, 8575, 774, 8582, 4300, 8573, 4838, 8765, 4843, 8763, 4768, 8747, 981, 8750, 976, 8749,
  4783, 8748, 4778, 8751, 4788, 8752, 4773, 8743, 8745, 973, 4252, 8559, 756, 8561, 751, 8560, 4726, 8562, 4262, 8557,
  748, 8563, 4257, 8555, 5358, 8909, 1144, 8913, 5397, 8912, 5404, 8466, 8441, 5414, 8480, 4010, 8481, 4015, 8482, 4020,
  8483, 3860, 8461, 3768, 8438, 3775, 8464, 8815, 5011, 8814, 5018, 8515, 8813, 5050, 8820, 5055, 8811, 4948, 8795, 1033,
  8798, 1028, 8797, 4963, 8796, 4958, 8799, 4968, 8793, 1025, 8800, 4953, 8791, 4169, 8531, 704, 8518, 699, 8517, 4121,
  8516, 4116, 8519, 4126, 8513, 696, 8520, 4111, 8511, 3870, 8493, 677, 8496, 671, 8495, 4053, 8494, 4048, 8497, 4058,
  8498, 4043, 8489, 8491, 668, 3880, 8726, 4184, 8538, 730, 8541, 725, 8540, 4199, 8539, 4194, 8542, 4204, 8536, 722,
  8543, 4189, 8534, 6003, 8934, 6008, 9070, 1157, 8921, 1152, 8920, 5429, 8919, 5424, 8922, 5434, 8923, 5419, 8915, 8917,
  1149, 5934, 9052, 5929, 8474, 3985, 8902, 5339, 8901, 8475, 5317, 8478, 4000, 8477, 3995, 8479, 4005, 8476, 3990, 8843,
  5118, 8842, 8869, 5205, 8868, 8473, 5234, 8874, 5239, 8873, 1007, 8777, 1002, 8776, 4890, 8775, 4885, 8778, 4895, 8773,
  999, 8779, 4880, 8771, 5212, 8867, 1085, 8854, 1080, 8853, 5157, 8852, 5152, 8855, 5162, 8850, 1077, 8856, 5147, 8848,
  5125, 8841, 1059, 1054, 8828, 8827, 5070, 8826, 5065, 8829, 5075, 8824, 1051, 8830, 5060, 8822, 5346, 8900, 1111, 8884,
  1106, 8883, 5264, 8882, 5259, 8885, 5269, 8886, 5254, 8878, 8880, 1103, 6059, 8954, 1184, 8942, 1178, 8941, 5487, 8940,
  5482, 8943, 5492, 8938, 1175, 8944, 5477, 8936,
];

// prettier-ignore
const RFS_L4_001_LOOSE: number[] = [
  8229, 3437, 8357, 3477, 8348, 3422, 8347, 3382, 8354, 3397, 8356, 3402, 8349, 8223, 3462, 8367, 3447, 8222, 3281, 8179,
  3256, 8286, 3271, 8288, 3314, 8271, 8233, 8361, 3432, 8215, 3427, 8218, 3487, 8214, 3497, 8217, 3051, 8210, 3068, 3034,
  8208, 8220, 8212, 3206, 8277, 3211, 8278, 8255, 3136, 3141, 8256, 8221, 3457, 3074, 8235, 3079, 8236, 3146, 8257, 3196,
  8276, 3201, 8263, 3084, 8237, 3176, 8262, 3181, 8238, 3216, 8279, 3246, 8284, 3251, 8267, 5890, 9050, 5880, 9049, 9047,
  5885, 5875, 9046, 5870, 9039, 3012, 8456, 8181, 3018, 8182, 8192, 8204, 8198,
];

// prettier-ignore
const RFL_L4_001_LOOSE: number[] = [
  9042, 5864, 9045, 5895, 9051, 5900, 9048, 3452, 8363, 3063, 8219, 3057, 8211, 3089, 8240, 3094, 8241, 3099, 8242, 3166,
  8261, 3171, 8243, 8359, 8231, 8227, 8225, 3442, 8368, 8366, 3472, 3482, 8365, 3492, 8364, 8178, 3417, 8358, 3412, 8346,
  3467, 3046, 8216, 3276, 8213, 3028, 8207, 3040, 8209, 3266, 8285, 3261, 8287, 3319, 8273, 3392, 8353, 3387, 8355, 3407,
  8351, 3221, 8280, 3151, 8258, 3226, 8281, 3156, 8259, 3231, 8282, 3236, 8283, 3241, 8269, 3161, 8260, 3186, 8275, 3191,
  8265, 8201, 8189, 8186, 8176, 3006, 8180, 3023, 8184,
];

// prettier-ignore
const HNG_L4_001_LOOSE: number[] = [
  2349, 2292, 2355, 2361, 2337, 2343, 2340, 2331, 2346, 2358, 2334, 2610, 4382, 7262, 2619, 8594, 8601, 8600, 2289, 2352,
  2286, 2607, 2616, 2322, 2325, 2328, 2595, 2604, 2613, 2601, 2394, 1593, 4483, 8635, 2319, 2310, 2316, 2592, 2313, 2304,
  2598, 2307, 2301, 1869, 1866, 2298, 1863, 2295, 2382, 1875, 1872, 1887, 2391, 2493, 1890, 2490, 2388, 2379, 2376, 5671,
  5680, 2385, 3962, 3961, 629, 627, 628, 626, 631, 625, 630, 2589, 2241, 2271, 2250, 2268, 2265, 2244, 2262, 2259,
  2277, 2274, 2283, 2280, 2247, 2586, 2577, 2256, 2253, 2196, 2583, 2574, 6972, 2580, 2571, 2238, 2232, 2565, 2568, 2226,
  2229, 2235, 2208, 2214, 2223, 2193, 2166, 2190, 2163, 2205, 2211, 2202, 2217, 2220, 2199, 2625, 2622, 2688, 2628, 2685,
  2682, 2187, 2160, 2709, 2184, 2157, 1884, 2487, 2774, 2771, 1881, 2484, 1878, 1917, 1914, 4536, 1893, 5739, 1911, 1902,
  1908, 2475, 2481, 2472, 1896, 1905, 1899, 2478, 2469, 1596, 8671, 8678, 9012, 2454, 2451, 2466, 2759, 2756, 2765, 2768,
  2753, 2762, 2448, 2445, 2442, 1845, 1857, 1842, 1854, 1848, 1851, 1839, 1860, 4680, 2463, 2460, 4632, 2457, 2178, 2172,
  2679, 2706, 2175, 2181, 2169, 2154, 2562, 2145, 2703, 2676, 2142, 2139, 2148, 2151, 2673, 2700, 2544, 2121, 2124, 2559,
  2130, 2100, 2118, 2697, 2115, 2694, 2670, 2667, 2097, 2112, 2109, 2094, 2106, 2091, 2556, 2127, 2103, 2088, 2553, 2136,
  2133, 2550, 2547, 2691, 2664, 2724, 2079, 2076, 2085, 2721, 2082, 2661, 2718, 2658, 2715, 2655, 2652, 2712, 2643, 2640,
  2637, 2634, 2631, 2646, 2649,
];

// prettier-ignore
const HNG_L4_002_LOOSE: number[] = [
  262, 220, 199, 196, 217, 70, 1650, 187, 259, 232, 1647, 229, 1644, 265, 1491, 1485, 1494, 1497, 1488, 1482,
  46, 616, 115, 205, 604, 202, 1632, 1629, 181, 193, 178, 190, 1626, 1674, 1662, 106, 103, 1671, 280, 2403,
  2406, 1659, 1656, 1668, 2400, 226, 214, 1623, 2412, 2409, 2397, 1620, 1641, 1617, 1614, 277, 1638, 208, 223, 211,
  184, 1602, 1599, 274, 1611, 1635, 1608, 238, 1653, 235, 1665, 247, 241, 613, 244, 1605, 1797, 2427, 1989, 2013,
  1986, 2010, 1983, 2007, 1980, 1920, 2067, 2073, 2070, 2535, 2529, 2532, 1923, 2541, 1926, 514, 2538, 2052, 2523, 2064,
  2061, 520, 493, 2049, 2058, 451, 496, 460, 2046, 463, 334, 2055, 2043, 517, 484, 481, 586, 583, 469, 379,
  1830, 1836, 2040, 1827, 1833, 2037, 2526, 2520, 2034, 2511, 2517, 592, 595, 589, 2514, 2508, 2028, 2031, 499, 2022,
  2004, 1977, 2001, 1974, 2505, 1995, 2502, 1998, 1992, 2496, 1962, 1968, 1932, 1959, 2499, 1965, 1971, 532, 502, 367,
  2019, 370, 2025, 2016, 1929, 1956, 1944, 529, 526, 457, 580, 454, 1824, 445, 577, 442, 466, 607, 1821, 478,
  490, 475, 448, 487, 472, 112, 151, 145, 175, 1806, 1590, 58, 55, 142, 148, 67, 157, 169, 139, 127,
  64, 160, 166, 1794, 2433, 271, 172, 1803, 1587, 1584, 2430, 1800, 1812, 61, 268, 304, 133, 1809, 1557, 1566,
  1554, 1788, 1791, 2439, 2436, 1818, 130, 1815, 301, 1542, 1539, 1551, 562, 298, 295, 565, 154, 136, 124, 163,
  109, 121, 118, 289, 100, 286, 1572, 1503, 1506, 256, 88, 85, 253, 250, 82, 97, 94, 1689, 1581, 91,
  1686, 283, 292, 79, 1563, 1548, 1560, 1500, 1569, 1545, 2373, 2367, 52, 1683, 1707, 1704, 1701, 49, 1710, 1713,
  1698, 73, 1575, 1578, 2364, 2370, 1695, 1692, 43, 76, 39, 1941, 1953, 523, 1950, 1935, 1938, 619, 394, 1767,
  1947, 325, 1785, 1761, 1776, 568, 622, 550, 547, 559, 556, 1758, 553, 1764, 1527, 1512, 1524, 1509, 1536, 1521,
  436, 1782, 1770, 1773, 439, 1779, 574, 412, 571, 376, 319, 322, 430, 433, 418, 331, 406, 328, 421, 427,
  391, 409, 403, 400, 415, 610, 541, 1518, 1533, 1515, 538, 1530, 1725, 2418, 1719, 2424, 2415, 1731, 2421, 310,
  340, 307, 337, 1749, 1680, 313, 1743, 535, 1755, 1737, 1740, 1746, 1677, 1752, 316, 544, 343, 364, 1722, 1716,
  511, 424, 382, 388, 385, 397, 373, 1734, 1728, 355, 361, 358, 346, 349, 352, 505, 508,
];

/** Expand compact suffix arrays into the `loose` → `lc` child hierarchy expected by the BOM tree. */
function westminsterLoose(wpId: string, suffixes: number[]): IFabItem[] {
  const prefix = 'rsMneTzaHKY.trb-';
  return [{
    fabItemType: 'loose' as const,
    id: `loose-${wpId}`,
    name: 'Loose Parts',
    workPackageId: wpId,
    children: suffixes.map(s => {
      const eid = `${prefix}${s}`;
      return {
        fabItemType: 'lc' as const,
        id: `lc-${wpId}-${eid}`,
        name: eid,
        itemIds: [eid],
        workPackageId: wpId,
      } as IFabItem;
    }),
  } as IFabItem];
}

/**
 * Westminster Pipe Demo 2024 — Corsa snapshot from 2026-05-19.
 * TC project `yo3lngPShY4`, file id `rsMneTzaHKY`.
 * 10 WPs (HWS-L4-001, HWR-L4-001, VNT-L4-001, GAS-L4-001, HWR-L4-002, HWS-L4-002, RFS-L4-001, RFL-L4-001, HNG-L4-001, HNG-L4-002), no seeded assemblies.
 */
function buildWestminsterSeed(): ModelWpSeed {
  return {
    modelId: 'westminster-seed',
    modelFileName: westminsterModelFile,
    projectId: 'PROJ-001',
    trimbleConnectProjectId: 'yo3lngPShY4',
    trimbleFileId: 'rsMneTzaHKY',
    workPackages: [
      {
        fabItemType: 'wp',
        id: 'wp-1779181704021-bfsgz0',
        name: 'HWS-L4-001',
        workPackageColor: '#00CEC9',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-06-15T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T09:08:24.021Z'),
        children: westminsterLoose('wp-1779181704021-bfsgz0', HWS_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779182010299-g3shdk',
        name: 'HWR-L4-001',
        workPackageColor: '#6F1E51',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-06-30T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T09:13:30.299Z'),
        children: westminsterLoose('wp-1779182010299-g3shdk', HWR_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779182709640-erceqd',
        name: 'VNT-L4-001',
        workPackageColor: '#A3CB38',
        workshopSlug: 'sheet-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Aluminum'],
        deliveryDate: new Date('2026-07-14T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T09:25:09.640Z'),
        children: westminsterLoose('wp-1779182709640-erceqd', VNT_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779183131761-a5la0w',
        name: 'GAS-L4-001',
        workPackageColor: '#1289A7',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Carbon'],
        deliveryDate: new Date('2026-07-28T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T09:32:11.761Z'),
        children: westminsterLoose('wp-1779183131761-a5la0w', GAS_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779185468557-yuyt80',
        name: 'HWR-L4-002',
        workPackageColor: '#2C3E8C',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-08-11T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:11:08.557Z'),
        children: westminsterLoose('wp-1779185468557-yuyt80', HWR_L4_002_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779186075419-a790nu',
        name: 'HWS-L4-002',
        workPackageColor: '#D35400',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-08-25T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:21:15.419Z'),
        children: westminsterLoose('wp-1779186075419-a790nu', HWS_L4_002_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779187282100-ne5so6',
        name: 'RFS-L4-001',
        workPackageColor: '#0984E3',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-09-07T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:41:22.100Z'),
        children: westminsterLoose('wp-1779187282100-ne5so6', RFS_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779187392539-zd4um9',
        name: 'RFL-L4-001',
        workPackageColor: '#B53471',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Copper'],
        deliveryDate: new Date('2026-09-21T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:43:12.539Z'),
        children: westminsterLoose('wp-1779187392539-zd4um9', RFL_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779187767707-0mqt1a',
        name: 'HNG-L4-001',
        workPackageColor: '#6D214F',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Carbon', 'Stainless'],
        deliveryDate: new Date('2026-10-05T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:49:27.707Z'),
        children: westminsterLoose('wp-1779187767707-0mqt1a', HNG_L4_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1779187887409-7fpsmt',
        name: 'HNG-L4-002',
        workPackageColor: '#30336B',
        workshopSlug: 'pipe-shop',
        fabDataWorkPackage: { status: 'Draft' },
        materials: ['Carbon', 'Stainless'],
        deliveryDate: new Date('2026-10-19T00:00:00.000Z'),
        createdDate: new Date('2026-05-19T10:51:27.409Z'),
        children: westminsterLoose('wp-1779187887409-7fpsmt', HNG_L4_002_LOOSE),
      },
    ],
    assemblies: [],
  };
}

function buildUniversityScienceSeed(): ModelWpSeed {
  return {
    modelId: 'university-science-seed',
    modelFileName: 'University Science Lab MEP.trb',
    projectId: 'PROJ-006',
    trimbleConnectProjectId: 'fw1diuMv6YY',
    workPackages: [],
    assemblies: [],
  };
}

/** Authoritative per-model registry (extend for additional Corsa projects / TRB files). */
export const MODEL_WP_SEED: ModelWpSeed[] = [buildWestminsterSeed(), buildUniversityScienceSeed()];

/** In-memory extras (viewer-created) keyed by logical model key (TC file id or seed modelId). */
const runtimeExtraByModelKey = new Map<string, { workPackages: IFabItem[]; assemblies: IFabItem[] }>();

function normalizeFileKey(name: string): string {
  return name.trim().toLowerCase();
}

/** Resolve seed row by Trimble file id and/or file name (including after dashboard open). */
export function resolveModelWpSeed(panelModelId: string, fileName?: string): ModelWpSeed | undefined {
  const fileKey = fileName ? normalizeFileKey(fileName) : '';
  const hit = MODEL_WP_SEED.find((s) => {
    if (s.modelId === panelModelId) return true;
    if (s.trimbleFileId && s.trimbleFileId === panelModelId) return true;
    if (fileKey && normalizeFileKey(s.modelFileName) === fileKey) return true;
    if (fileKey && fileKey.endsWith(normalizeFileKey(s.modelFileName))) return true;
    return false;
  });
  if (hit) {
    const clone: ModelWpSeed = {
      ...hit,
      workPackages: hit.workPackages.map((w) => ({ ...w, children: w.children ? [...w.children] : [] })),
      assemblies: hit.assemblies.map((a) => ({ ...a })),
    };
    return mergeRuntime(panelModelId, clone);
  }

  if (runtimeExtraByModelKey.has(panelModelId)) {
    const extra = runtimeExtraByModelKey.get(panelModelId)!;
    if (extra.workPackages.length || extra.assemblies.length) {
      return {
        modelId: panelModelId,
        modelFileName: fileName ?? panelModelId,
        projectId: 'PROJ-001',
        workPackages: extra.workPackages,
        assemblies: extra.assemblies,
      };
    }
  }
  return undefined;
}

function mergeRuntime(panelModelId: string, seed: ModelWpSeed): ModelWpSeed {
  const extra = runtimeExtraByModelKey.get(panelModelId);
  if (!extra) return seed;
  return {
    ...seed,
    workPackages: [...seed.workPackages, ...extra.workPackages],
    assemblies: [...seed.assemblies, ...extra.assemblies],
  };
}

/** Deep-clone an {@link IFabItem} for the runtime registry (drops `parent` to avoid cycles). */
function cloneFabItemWithoutParent(item: IFabItem): IFabItem {
  const { parent: _p, children, ...rest } = item;
  const next = { ...rest } as IFabItem;
  if (children?.length) {
    next.children = children.map((c) => cloneFabItemWithoutParent(c));
  }
  return next;
}

/** Attach viewer-created fabrication rows for this TC file id (session-only). */
export function appendRuntimeFabricationForModel(
  panelModelId: string,
  wp: IFabItem,
  assemblies: IFabItem[] = []
): void {
  let bucket = runtimeExtraByModelKey.get(panelModelId);
  if (!bucket) {
    bucket = { workPackages: [], assemblies: [] };
    runtimeExtraByModelKey.set(panelModelId, bucket);
  }
  const wpClone = cloneFabItemWithoutParent(wp);
  const wpIdx = bucket.workPackages.findIndex((w) => w.id === wpClone.id);
  if (wpIdx === -1) {
    bucket.workPackages.push(wpClone);
  } else {
    bucket.workPackages[wpIdx] = wpClone;
  }
  for (const a of assemblies) {
    const ac = cloneFabItemWithoutParent(a);
    const ai = bucket.assemblies.findIndex((x) => x.id === ac.id);
    if (ai === -1) {
      bucket.assemblies.push(ac);
    } else {
      bucket.assemblies[ai] = ac;
    }
  }
}

function serializeBound3d(
  b: NonNullable<IFabItem['dimensions']>,
  pad: string
): string {
  const p = `${pad}  `;
  return [
    `${pad}{`,
    `${p}min: { x: ${b.min.x}, y: ${b.min.y}, z: ${b.min.z} },`,
    `${p}max: { x: ${b.max.x}, y: ${b.max.y}, z: ${b.max.z} },`,
    `${pad}},`,
  ].join('\n');
}

/**
 * Serialize a fabrication item as a paste-ready TypeScript object literal (no `parent` links).
 */
function serializeFabItemForSeed(item: IFabItem, depth: number): string {
  const pad = '  '.repeat(depth);
  const p1 = '  '.repeat(depth + 1);
  const lines: string[] = [`${pad}{`];

  const addLine = (s: string) => lines.push(s);

  addLine(`${p1}fabItemType: ${JSON.stringify(item.fabItemType)},`);
  addLine(`${p1}id: ${JSON.stringify(item.id)},`);
  addLine(`${p1}name: ${JSON.stringify(item.name)},`);

  if (item.description !== undefined) addLine(`${p1}description: ${JSON.stringify(item.description)},`);
  if (item.domain !== undefined) addLine(`${p1}domain: ${JSON.stringify(item.domain)},`);

  if (item.modelInfo) {
    const m = item.modelInfo;
    addLine(`${p1}modelInfo: {`);
    addLine(`${p1}  modelId: ${JSON.stringify(m.modelId)},`);
    addLine(`${p1}  versionId: ${JSON.stringify(m.versionId)},`);
    addLine(`${p1}  name: ${JSON.stringify(m.name)},`);
    addLine(`${p1}  isLoaded: ${m.isLoaded},`);
    if (m.placementPos) {
      const pos = m.placementPos;
      addLine(`${p1}  placementPos: { x: ${pos.x}, y: ${pos.y}, z: ${pos.z} },`);
    }
    addLine(`${p1}},`);
  }

  if (item.itemIds?.length) {
    addLine(`${p1}itemIds: ${JSON.stringify(item.itemIds)},`);
  }
  if (item.assemblyColor !== undefined) addLine(`${p1}assemblyColor: ${JSON.stringify(item.assemblyColor)},`);
  if (item.isColorized !== undefined) addLine(`${p1}isColorized: ${JSON.stringify(item.isColorized)},`);
  if (item.isTagged !== undefined) addLine(`${p1}isTagged: ${JSON.stringify(item.isTagged)},`);
  if (item.tagHangers !== undefined) addLine(`${p1}tagHangers: ${item.tagHangers},`);

  if (item.fabDataAssembly) {
    const f = item.fabDataAssembly;
    addLine(`${p1}fabDataAssembly: {`);
    addLine(`${p1}  ready: ${f.ready},`);
    if (f.assemblyStatus !== undefined) {
      addLine(`${p1}  assemblyStatus: ${JSON.stringify(f.assemblyStatus)},`);
    }
    addLine(`${p1}},`);
  }

  if (item.materials?.length) {
    addLine(`${p1}materials: ${JSON.stringify(item.materials)},`);
  }

  if (item.workPackageColor !== undefined) {
    addLine(`${p1}workPackageColor: ${JSON.stringify(item.workPackageColor)},`);
  }
  if (item.workshopSlug !== undefined) {
    addLine(`${p1}workshopSlug: ${JSON.stringify(item.workshopSlug)},`);
  }
  if (item.fabDataWorkPackage) {
    const f = item.fabDataWorkPackage;
    addLine(`${p1}fabDataWorkPackage: {`);
    if (f.status !== undefined) addLine(`${p1}  status: ${JSON.stringify(f.status)},`);
    addLine(`${p1}},`);
  }

  if (item.orgId !== undefined) addLine(`${p1}orgId: ${JSON.stringify(item.orgId)},`);
  if (item.drawingId !== undefined) addLine(`${p1}drawingId: ${JSON.stringify(item.drawingId)},`);
  if (item.workPackageId !== undefined) addLine(`${p1}workPackageId: ${JSON.stringify(item.workPackageId)},`);
  if (item.workPackageGroupId !== undefined) {
    addLine(`${p1}workPackageGroupId: ${JSON.stringify(item.workPackageGroupId)},`);
  }

  const toDate = (d: Date | undefined): Date | undefined =>
    d instanceof Date && !isNaN(d.getTime()) ? d : undefined;
  const sDate = toDate(item.startDate);
  if (sDate) addLine(`${p1}startDate: new Date(${JSON.stringify(sDate.toISOString())}),`);
  const dDate = toDate(item.deliveryDate);
  if (dDate) addLine(`${p1}deliveryDate: new Date(${JSON.stringify(dDate.toISOString())}),`);
  if (item.createdBy !== undefined) addLine(`${p1}createdBy: ${JSON.stringify(item.createdBy)},`);
  const cDate = toDate(item.createdDate);
  if (cDate) addLine(`${p1}createdDate: new Date(${JSON.stringify(cDate.toISOString())}),`);
  const sxDate = toDate(item.sxExportDate);
  if (sxDate) addLine(`${p1}sxExportDate: new Date(${JSON.stringify(sxDate.toISOString())}),`);

  if (item.totalWeight !== undefined) addLine(`${p1}totalWeight: ${item.totalWeight},`);
  if (item.dimensions) {
    addLine(`${p1}dimensions:`);
    lines.push(serializeBound3d(item.dimensions, p1));
  }
  if (item.partCount !== undefined) addLine(`${p1}partCount: ${item.partCount},`);

  if (item.children?.length) {
    addLine(`${p1}children: [`);
    for (const c of item.children) {
      lines.push(serializeFabItemForSeed(c, depth + 2) + ',');
    }
    addLine(`${p1}],`);
  }

  addLine(`${pad}}`);
  return lines.join('\n');
}

function formatSeedCommentForModelKey(panelModelId: string): string {
  const matchBySeedId = MODEL_WP_SEED.find((s) => s.modelId === panelModelId);
  if (matchBySeedId) {
    return `// panelModelId: ${panelModelId} — matches static seed: ${matchBySeedId.modelFileName} (${matchBySeedId.projectId})\n// Paste workPackages/assemblies below into build*Seed() for that model.`;
  }
  const key = normalizeFileKey(panelModelId);
  const matchFile = MODEL_WP_SEED.find(
    (s) =>
      key.includes(normalizeFileKey(s.modelFileName)) ||
      normalizeFileKey(s.modelFileName).includes(key.replace(/\.trb$/i, ''))
  );
  if (matchFile) {
    return `// panelModelId: ${panelModelId} — likely: ${matchFile.modelFileName} (${matchFile.projectId})\n// Paste into build*Seed() that uses that TRB name / project.`;
  }
  return `// panelModelId: ${panelModelId}\n// Map this Trimble file id to the correct buildWestminsterSeed / buildUniversityScienceSeed return object.`;
}

/**
 * Export a paste-ready TypeScript fragment for every model key that has runtime-recorded WPs/assemblies.
 * Use from a dev-only control after authoring examples in the viewer; paste into {@link MODEL_WP_SEED} builders.
 */
export function exportSeedSnapshot(): string {
  if (runtimeExtraByModelKey.size === 0) {
    return [
      '// No runtime extras recorded yet.',
      '// Load a model, create work packages/assemblies, then re-export.',
      '// Known seeds:',
      ...MODEL_WP_SEED.map(
        (s) =>
          `//   - ${s.modelFileName}  modelId=${s.modelId}  projectId=${s.projectId}  tc=${s.trimbleConnectProjectId ?? '?'}`
      ),
    ].join('\n');
  }

  const blocks: string[] = [
    '// --- Runtime fabrication snapshot (paste into model-work-packages.mock seed builders) ---',
    '// After paste, remove duplicate runtime-only entries if you also keep appendRuntimeFabricationForModel calls.',
    '',
  ];

  for (const [modelKey, extra] of runtimeExtraByModelKey) {
    if (!extra.workPackages.length && !extra.assemblies.length) continue;
    blocks.push(formatSeedCommentForModelKey(modelKey));
    blocks.push('workPackages: [');
    for (const wp of extra.workPackages) {
      blocks.push(serializeFabItemForSeed(wp, 2) + ',');
    }
    blocks.push('],');
    blocks.push('assemblies: [');
    for (const a of extra.assemblies) {
      blocks.push(serializeFabItemForSeed(a, 2) + ',');
    }
    blocks.push('],');
    blocks.push('');
  }

  return blocks.join('\n');
}

/**
 * Export a paste-ready TypeScript fragment from **live store state** for the given model.
 * Unlike {@link exportSeedSnapshot} (which only reads the runtime registry), this captures
 * the full WP tree including loose containers, groups, and all assembly linkages.
 */
export function exportStoreSnapshotForModel(
  panelModelId: string,
  workPackages: IFabItem[],
  assemblies: IFabItem[]
): string {
  if (!workPackages.length && !assemblies.length) {
    return '// No work packages or assemblies in the store for this model.';
  }

  const blocks: string[] = [
    '// --- Store snapshot for model (paste into model-work-packages.mock seed builders) ---',
    formatSeedCommentForModelKey(panelModelId),
    '',
    'workPackages: [',
  ];

  for (const wp of workPackages) {
    const clean = cloneFabItemWithoutParent(wp);
    blocks.push(serializeFabItemForSeed(clean, 2) + ',');
  }
  blocks.push('],');
  blocks.push('assemblies: [');
  for (const a of assemblies) {
    const clean = cloneFabItemWithoutParent(a);
    blocks.push(serializeFabItemForSeed(clean, 2) + ',');
  }
  blocks.push('],');

  return blocks.join('\n');
}

/** Seeds that belong to a Trimble Connect project UUID (for home background fallback). */
export function getSeedsForTrimbleProject(tcProjectId: string): ModelWpSeed[] {
  return MODEL_WP_SEED.filter((s) => s.trimbleConnectProjectId === tcProjectId);
}

/** Find static seed entry that defines this work package id (for focus navigation). */
export function findSeedForWorkPackageId(workPackageId: string): ModelWpSeed | undefined {
  return MODEL_WP_SEED.find((s) => s.workPackages.some((wp) => wp.id === workPackageId));
}

/**
 * Find the panel model key (TC file id) under which a runtime-created
 * work package was registered. Used by focus navigation to resolve the
 * correct model for dynamically created WPs not present in MODEL_WP_SEED.
 */
export function findRuntimeModelKeyForWorkPackageId(workPackageId: string): string | undefined {
  for (const [modelKey, extra] of runtimeExtraByModelKey.entries()) {
    if (extra.workPackages.some((wp) => wp.id === workPackageId)) {
      return modelKey;
    }
  }
  return undefined;
}

/** Static Corsa id for known Trimble Connect staging UUIDs used in mock seeds. */
export function corsaProjectIdForTrimble(tcProjectId: string): string | undefined {
  const map: Record<string, string> = {
    yo3lngPShY4: 'PROJ-001',
    fw1diuMv6YY: 'PROJ-006',
  };
  return map[tcProjectId];
}
