<?php
declare(strict_types=1);

namespace MageOS\PageBuilderViewports\Plugin;

use MageOS\PageBuilderViewports\Model\PresetsProvider;
use Magento\PageBuilder\Model\Stage\Config;

/**
 * Hands the width presets to the stage's JavaScript configuration.
 */
class StageConfigPlugin
{
    public function __construct(private readonly PresetsProvider $presets)
    {
    }

    /**
     * @param Config $subject
     * @param array<string, mixed> $result
     * @return array<string, mixed>
     */
    public function afterGetConfig(Config $subject, array $result): array
    {
        $result['mageosViewportPresets'] = $this->presets->getPresets();

        return $result;
    }
}
